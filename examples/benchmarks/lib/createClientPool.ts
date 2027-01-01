import type {EventSource} from "eventsource";
import {createEventSource} from "./createEventSource";

export const createClientPool = async (
	port: number,
	numberOfClients = 1
): Promise<EventSource[]> => {
	const results = await Promise.allSettled(
		Array.from({length: numberOfClients}, () => createEventSource(port))
	);
	const sources = results.flatMap((result) =>
		result.status === "fulfilled" ? [result.value] : []
	);
	const failed = results.find((result) => result.status === "rejected");

	if (failed) {
		for (const source of sources) source.close();
		throw failed.reason;
	}

	return sources;
};
