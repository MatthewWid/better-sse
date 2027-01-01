import {createServer, type Server} from "node:http";
import type {AddressInfo} from "node:net";
import {Suite as BenchmarkSuite} from "benchmark";
import type {EventSource} from "eventsource";
import express, {type Express} from "express";

/** Verify one actual delivery to each client before measuring push throughput. */
function verifyDelivery(
	clients: EventSource[],
	run: () => void
): Promise<void> {
	return new Promise((resolve, reject) => {
		const waiting = new Set(clients);
		const cleanup: (() => void)[] = [];
		const finish = (error?: Error) => {
			clearTimeout(timer);
			for (const remove of cleanup) remove();
			if (error) reject(error);
			else resolve();
		};
		const timer = setTimeout(() => {
			finish(new Error(`No test event received by ${waiting.size} client(s)`));
		}, 5000);

		for (const client of clients) {
			const onMessage = (event: MessageEvent) => {
				if (event.data !== "1") {
					finish(new Error(`Expected data 1, received ${event.data}`));
					return;
				}
				waiting.delete(client);
				if (waiting.size === 0) finish();
			};
			const onError = () => finish(new Error("EventSource connection failed"));
			client.addEventListener("message", onMessage);
			client.addEventListener("error", onError);
			cleanup.push(() => {
				client.removeEventListener("message", onMessage);
				client.removeEventListener("error", onError);
			});
		}
		try {
			run();
		} catch (error) {
			finish(error instanceof Error ? error : new Error(String(error)));
		}
	});
}

/**
 * Wrap the Benchmark.js Suite to manage local servers and verify delivery
 * before timing the synchronous push and broadcast calls.
 */
export class Suite extends BenchmarkSuite {
	private cleanups: (() => Promise<void>)[] = [];

	constructor(
		name: string,
		private createBenchmarks: () => Promise<void>
	) {
		super(name, {async: true});

		this.on("start", () => {
			console.log(`Benchmarking "${name}".`);
		});

		this.on("cycle", (event: Event) => {
			console.log(String(event.target));
		});
	}

	/** Run or check this suite, closing its connections even if a case fails. */
	execute = async (checkOnly: boolean) => {
		try {
			await this.createBenchmarks();
			if (checkOnly) return;
			await new Promise<void>((resolve, reject) => {
				this.on("complete", () => resolve());
				this.on("error", () => {
					reject(new Error(`Benchmark suite "${this.name}" failed`));
					this.abort();
				});
				this.run();
			});
		} finally {
			await Promise.all(this.cleanups.map((cleanup) => cleanup()));
		}
	};

	/**
	 * Create a benchmark with its own loopback HTTP server and ephemeral port.
	 */
	addBenchmark = async (
		name: string,
		setup: (context: {
			app: Express;
			server: Server;
			listen: () => Promise<number>;
			onCleanup: (cleanup: () => void) => void;
		}) => Promise<{run: () => void; clients: EventSource[]}>
	): Promise<void> => {
		const app = express();
		const server = createServer(app);
		let clients: EventSource[] = [];
		const teardowns: (() => void)[] = [];
		this.cleanups.push(async () => {
			for (const client of clients) client.close();
			try {
				for (const teardown of teardowns) teardown();
			} finally {
				if (server.listening) {
					await new Promise<void>((resolve) => {
						server.close(() => resolve());
						server.closeAllConnections();
					});
				}
			}
		});

		const result = await setup({
			app,
			server,
			listen: () => {
				return new Promise<number>((resolve, reject) => {
					server.once("error", reject);
					server.listen(0, "127.0.0.1", () => {
						server.removeListener("error", reject);
						resolve((server.address() as AddressInfo).port);
					});
				});
			},
			onCleanup: (cleanup) => teardowns.push(cleanup),
		});
		clients = result.clients;
		await verifyDelivery(clients, result.run);
		console.log(`${this.name}: ${name} verified (${clients.length} client(s))`);
		super.add(name, result.run);
	};
}
