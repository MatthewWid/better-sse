import {EventSource} from "eventsource";

const createEventSource = (port: number, path = "/sse") => {
	const url = `http://127.0.0.1:${port}${path}`;
	const eventSource = new EventSource(url);

	return new Promise<EventSource>((resolve, reject) => {
		const cleanup = () => {
			clearTimeout(timer);
			eventSource.removeEventListener("open", onOpen);
			eventSource.removeEventListener("error", onError);
		};
		const onOpen = () => {
			cleanup();
			resolve(eventSource);
		};
		const fail = (message: string) => {
			cleanup();
			eventSource.close();
			reject(new Error(message));
		};
		const onError = () => fail(`Could not connect to ${url}`);
		const timer = setTimeout(
			() => fail(`Timed out connecting to ${url}`),
			5000
		);

		eventSource.addEventListener("open", onOpen);
		eventSource.addEventListener("error", onError);
	});
};

export {createEventSource};
