import {createSession, type Session} from "better-sse";
import type {Response as ExpressResponse} from "express";
import SSE, {type Client} from "sse";
// @ts-expect-error SseChannel has no type declarations
import SseChannel from "sse-channel";
import {createClientPool} from "../lib/createClientPool";
import {Suite} from "./Suite";

export const suite = new Suite("Push events with sessions", async () => {
	await suite.addBenchmark("better-sse", async ({app, listen}) => {
		let session: Session;

		app.get("/sse", async (req, res) => {
			session = await createSession(req, res);
		});

		const port = await listen();

		const clients = await createClientPool(port);

		let count = 0;

		return {
			run: () => {
				session.push(++count);
			},
			clients,
		};
	});

	await suite.addBenchmark("sse-channel", async ({app, listen, onCleanup}) => {
		const channel = new SseChannel({jsonEncode: true});
		onCleanup(() => channel.close());

		let res: ExpressResponse;

		app.get("/sse", (req, _res) => {
			res = _res;
			channel.addClient(req, res);
		});

		const port = await listen();

		const clients = await createClientPool(port);

		let count = 0;

		return {
			run: () => {
				++count;

				channel.send(
					{
						event: "message",
						data: count,
						id: count,
					},
					[res]
				);
			},
			clients,
		};
	});

	await suite.addBenchmark("sse", async ({server, listen}) => {
		const sse = new SSE(server);

		let client: Client;

		sse.on("connection", (_client) => {
			client = _client;
		});

		const port = await listen();

		const clients = await createClientPool(port);

		let count = 0;

		return {
			run: () => {
				const stringified = (++count).toString();

				client.send({
					event: "message",
					data: stringified,
					id: stringified,
				});
			},
			clients,
		};
	});
});
