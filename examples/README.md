# Better SSE Examples

This directory showcases examples of using Better SSE.

## Usage

1. Move into the `examples` directory and run `npm i` to install dependencies.
2. Move into the project directory of an example you want to view (Eg, `cd ./getting-started`).
3. Run `npm run start`.

## Benchmarks

From the `benchmarks` directory, run `npm run start` to compare the existing
single-client push and ten-client broadcast cases. The harness checks that every
connected client receives a sample event before measuring synchronous server
push/broadcast throughput (not end-to-end delivery latency).

Use `npm run start -- --check` to check delivery and clean shutdown without
running the timed benchmarks. From the `examples` directory, `npm run
test:benchmarks` verifies that all six cases complete and the process exits.
The benchmark servers listen only on local loopback addresses.

## Table of Contents

### Use Cases

-   [Getting Started](./getting-started)
-   [Channels](./channels)
-   [Streams](./streams)
-   [Benchmarks](./benchmarks)
-   [Chat room](./chat)
-   [System Resource Monitor](./resource-monitor)

### Frameworks

-   [htmx](./htmx)
-   [Node HTTP/1 API](./http1)
-   [Node HTTP/2 Compatibility API](./http2-compat)
-   [Fetch API](./fetch)

### Connection Adapters

-   [Koa](./koa-connection-adapter)
