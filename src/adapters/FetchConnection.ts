import {type BuiltInConnectionOptions, Connection} from "./Connection";

class FetchConnection extends Connection {
	private static encoder = new TextEncoder();
	private controller = new AbortController();
	private disconnectAbortSignal: AbortSignal;
	private writer: WritableStreamDefaultWriter;

	url: URL;
	request: Request;
	response: Response;

	constructor(
		request: Request,
		response: Response | null,
		options: BuiltInConnectionOptions = {}
	) {
		super();

		this.url = new URL(request.url);

		this.request = request;

		this.disconnectAbortSignal = AbortSignal.any([
			request.signal,
			this.controller.signal,
		]);

		const {readable, writable} = new TransformStream();

		this.writer = writable.getWriter();

		// Cancelling the response body (e.g. an `EventSource` reconnect or a closed tab)
		// errors the writable stream without aborting the request signal.
		this.writer.closed.catch(this.onWriteError);

		this.response = new Response(readable, {
			status:
				options.statusCode ??
				response?.status ??
				Connection.constants.RESPONSE_CODE,
			headers: Connection.constants.RESPONSE_HEADERS,
		});

		if (response) {
			Connection.applyHeaders(response.headers, this.response.headers);
		}

		if (options.headers) {
			Connection.applyHeaders(options.headers, this.response.headers);
		}
	}

	get disconnectSignal(): AbortSignal {
		return this.disconnectAbortSignal;
	}

	private onWriteError = (reason: unknown): void => {
		this.controller.abort(reason);
	};

	sendHead = (): void => {
		// noop
	};

	sendChunk = (chunk: string): void => {
		const encoded = FetchConnection.encoder.encode(chunk);
		this.writer.write(encoded).catch(this.onWriteError);
	};

	cleanup = (): void => {
		this.writer.close().catch(() => {
			// noop: already errored and disconnected at this point
		});
	};
}

export {FetchConnection};
