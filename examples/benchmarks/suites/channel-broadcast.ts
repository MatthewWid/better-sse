import {createChannel, createSession} from "better-sse";
// @ts-expect-error EasySse has no type declarations
import EasySse from "easy-server-sent-events";
// @ts-expect-error SseChannel has no type declarations
import SseChannel from "sse-channel";
import {createClientPool} from "../lib/createClientPool";
import {Suite} from "./Suite";

export const suite = new Suite("Broadcast events with channels", async () => {
	const numberOfClients = 10;

	await suite.addBenchmark("better-sse", async ({app, listen}) => {
		const channel = createChannel();

		app.get("/sse", async (req, res) => {
			channel.register(await createSession(req, res));
		});

		const port = await listen();

		let count = 0;

		return {
			run: () => {
				channel.broadcast(++count);
			},
			clients: await createClientPool(port, numberOfClients),
		};
	});

	await suite.addBenchmark("sse-channel", async ({app, listen, onCleanup}) => {
		let count = 0;

		const channel = new SseChannel({jsonEncode: true});
		onCleanup(() => channel.close());

		app.get("/sse", (req, res) => {
			channel.addClient(req, res);
		});

		const port = await listen();

		return {
			run: () => {
				++count;

				channel.send({
					event: "message",
					data: count,
					id: count,
				});
			},
			clients: await createClientPool(port, numberOfClients),
		};
	});

	await suite.addBenchmark("easy-server-sent-events", async ({app, listen}) => {
		const {SSE, send} = EasySse({endpoint: "/sse"});

		app.get("/sse", (req, res, next) => {
			SSE(req, res, next);
			res.flushHeaders();
		});

		const port = await listen();

		let count = 0;

		return {
			run: () => {
				send("all", "message", ++count);
			},
			clients: await createClientPool(port, numberOfClients),
		};
	});
});
