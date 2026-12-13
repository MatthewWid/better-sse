# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.17.0 - 2026-12-13

### Added

* Added the `Connection#disconnectSignal` property for custom [connection adapters](https://matthewwid.github.io/better-sse/guides/connection-adapters/) to provide the `AbortSignal` used to detect client disconnection. It defaults to the [`signal`](https://developer.mozilla.org/en-US/docs/Web/API/Request/signal) of the request.

### Changed

* `Session#push`, `Channel#broadcast` and `EventBuffer#push` no longer write an `event` field when no event name is given, instead of writing the default name `"message"`. Clients continue to dispatch these events as `"message"` per [the specification](https://html.spec.whatwg.org/multipage/server-sent-events.html#dispatchMessage). The `push` and `broadcast` events now emit `undefined` as the event name in this case.
* Bump minimum supported Node.js version to 22.

### Fixed

* Fixed Fetch sessions not detecting client disconnection when the response body was cancelled.
* Fixed process crashing due to unhandled promise rejections from writing to or closing the response Fetch session.
* Fixed Node HTTP/1 and HTTP/2 sessions not detecting client disconnection when the request body had been fully read before the session was created. Built-in adapters no longer treat request stream's [`close`](https://nodejs.org/api/http.html#event-close_2) event as a client disconnection.

## 0.16.1 - 2025-12-29

### Fixed

* Fixed a crash that occurred when the underlying [socket](https://nodejs.org/docs/latest/api/net.html#class-netsocket) of the Node [request](https://nodejs.org/docs/latest/api/http.html#messagesocket) or [response](https://nodejs.org/docs/latest/api/http.html#responsesocket) did not define an implementation of the [`setNoDelay`](https://nodejs.org/docs/latest/api/net.html#socketsetnodelaynodelay) method.

## 0.16.0 - 2025-12-29

### Added

* Added support for passing custom [connection adapters](https://matthewwid.github.io/better-sse/guides/connection-adapters/) to the `Session` constructor that enables compatibility with any protocol, framework or runtime environment.

### Changed

* Update event ID generation to use `randomUUID` from the [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID) instead of [`node:crypto`](https://nodejs.org/api/crypto.html).
* Update Node HTTP/1 and HTTP/2 Compatibility adapters to [disable Nagle's algorithm](https://nodejs.org/docs/latest/api/net.html#socketsetnodelaynodelay) on the underlying socket to reduce latency.

### Fixed

* Fixed [a warning](https://nodejs.org/api/events.html#emittersetmaxlistenersn) being printed by the Node internals when adding more than ten listeners to events emitted by sessions and channels.
* Fixed a crash that occurred when passing a [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) but no corresponding [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response) object from the [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) to the `Session` constructor.
* Fixed a crash that occurred when the request had no `Host` header when using the [Node HTTP/1](https://nodejs.org/api/http.html) or [Node HTTP/2 Compatibility](https://nodejs.org/api/http2.html#compatibility-api) API.

## 0.15.1 - 2025-05-26

### Added

* Added support for publishing on the [JavaScript Registry (JSR)](https://jsr.io/).

### Fixed

* Fixed the `stream`, `iterate` and `EventBuffer#clear` methods not having explicit return types, resulting in [slow inference](https://jsr.io/docs/about-slow-types) in certain environments.

## 0.15.0 - 2025-05-22

### Added

* Added support for the `Session` constructor to be able to take in a [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) (and optionally a [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response)) object from the [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API).
* Added the `Session#getRequest` and `Session#getResponse` methods to retrieve the Fetch API `Request` and `Response` objects, respectively.
* Added the `createResponse` utility function to create a `Session` instance and immediately return its associated `Response` object.
* Added type overloads for each combination of arguments to `createSession` and the `Session` constructor.
* Added support for passing a `ReadableStream` from the Web Streams API to `Session#stream` and `EventBuffer#stream`.

### Changed

* Update type of `Session` constructor `options#headers` argument to accept any `string->(string | string[] | undefined)` type rather than only `OutgoingHttpHeaders`.
* Update the `Session` constructor `options#headers` argument to omit headers whose values are given as `undefined`, rather than an empty string.
* Update the `Session` constructor to throw if given an `IncomingMessage` or `Http2ServerRequest` with no corresponding `ServerResponse` or `Http2ServerResponse`, respectively.

### Fixed

* Fixed [connection-specific headers](https://www.rfc-editor.org/rfc/rfc9110.html#section-7.6.1) being sent when using HTTP/2, causing the response [to be treated as malformed](https://httpwg.org/specs/rfc9113.html#ConnectionSpecific).

### Removed

* Removed the deprecated [Session](./docs/api.md#session) `.event`, `.data`, `.id`, `.retry`, `.comment`, `.dispatch` and `.flush` methods.

## 0.14.1 - 2024-10-27

### Changed

* Update links to point to [new documentation website](https://matthewwid.github.io/better-sse).

## 0.14.0 - 2024-10-18

### Fixed

* Fixed default state type when creating sessions and channels with `createSession` and `createChannel` being set to `unknown` instead of `DefaultSessionState` and `DefaultChannelState`, respectively.
* Fixed package directly exporting a single object containing exports, breaking named imports when using ESModules, and instead dual-export two separate builds to support both ESM and CJS.

### Removed

* Dropped support for Node 17 and below.

## 0.13.0 - 2024-08-23

### Added

* Added the ability to set an initial value for the `state` property in the `Session` and `Channel` constructor `options` objects.

### Removed

* Removed constraints that enforced that `State` generics passed to `Session` and `Channel` extend from `Record<string, unknown>`.

## 0.12.1 - 2024-05-24

### Fixed

* Fixed types for channel and session emitted event names.

## 0.12.0 - 2024-05-10

### Added

* Added the ability to set a custom event ID when using [`Channel#broadcast`](./docs/api.md#channelbroadcast-data-unknown-eventname-string-options-object--this).

## 0.11.0 - 2024-02-08

### Added

* Added the [`SseError`](./docs/api.md#sseerror) custom error object that wraps all thrown errors.

### Changed

* Update the [`Session#push`](./docs/api.md#sessionpush-data-unknown-eventname-string-eventid-string--this) method to throw if the session is not connected.

### Fixed

* Fixed session not detecting a response stream disconnect.

## 0.10.0 - 2023-09-28

### Added

* Added the [`Session#batch`](./docs/api.md#sessionbatch-batcher-eventbuffer--buffer-eventbuffer--void--promisevoid--promisevoid) method that can be used to batch multiple events into a single transmission over the wire.
* Added the [`EventBuffer`](./docs/api.md#eventbuffer) class that can be used to write raw spec-compliant SSE fields into a text buffer that can be sent directly over the wire.

### Deprecated

* Deprecate the [Session](./docs/api.md#session) `.event`, `.data`, `.id`, `.retry`, `.comment`, `.dispatch` and `.flush` methods in favour of using [event buffers](./docs/api.md#eventbuffer) instead.

## 0.9.0 - 2023-08-14

### Added

* Added the ability to type the `state` property of sessions registered with a [Channel](./docs/api.md#channel) via an optional second generic argument to the `Channel` constructor.
* Added the [`DefaultChannelState` interface](./docs/api.md#channelstate-state) that may be used via module augmentation to alter the default channel state type for all channels.

### Changed

* Update the [`SessionState` interface](docs/api.md#sessionstate-state) to be named `DefaultSessionState`.

## 0.8.0 - 2022-06-02

### Added

* Added an internal data buffer to [Session](./docs/api.md#session) that buffers written data internally until it is flushed to the client using the new [`Session#flush`](./docs/api.md#sessionflush---this) method.
* Added the `Pragma`, `X-Accel-Buffering` headers and add additional values to the `Cache-Control` default header to further disable all forms of caching.
* Added support for supplying the [Node HTTP/2 compatibility API](https://nodejs.org/api/http2.html#compatibility-api) `Http2ServerRequest` and `Http2ServerResponse` objects to the [`Session`](./docs/api.md#session) constructor `req` and `res` parameters, respectively.

### Changed

* Update the [`Session#event`](./docs/api.md#sessionevent-type-string--this), [`Session#data`](./docs/api.md#sessiondata-data-any--this), [`Session#id`](./docs/api.md#sessionid-id-string--this), [`Session#retry`](./docs/api.md#sessionretry-time-number--this) and [`Session#comment`](./docs/api.md#sessioncomment-text-string--this) methods to write to the internal data buffer instead of sending the field data over the wire immediately.
* Update the [`Session#dispatch`](./docs/api.md#sessiondispatch---this) method to only write a newline (and to the internal data buffer) and not flush the written data to the client.
* Update the [`Channel#broadcast`](./docs/api.md#channelbroadcast-data-unknown-eventname-string-options-object--this) method to generate its own custom event ID and thus add it as an additional argument to its `broadcast` event callback function.
* Update the [`Channel#register`](./docs/api.md#channelregister-session-session--this) and [`Channel#deregister`](./docs/api.md#channelderegister-session-session--this) to not do anything if the channel is already registered or deregistered, respectively.
* Update the [`Session` constructor options `header` field](./docs/api.md#session) to overwrite conflicting default headers instead of being ignored.
* Update auto-generated event IDs to be guaranteed to be a cryptographically unique string instead of a pseudorandomly generated string of eight characters.

### Fixed

* Fixed the Channel `session-disconnected` being fired after instead of before the session is deregistered.

### Removed

* Removed the ability to pass `null` to [`Session#id`](./docs/api.md#sessionid-id-string--this). Give no arguments at all instead.

## 0.7.1 - 2022-01-11

### Fixed

* Removed type-declarations generated from unit testing files.

## 0.7.0 - 2022-01-08

### Added

* Added the ability to the [`Session#push`](./docs/api.md#sessionpush-data-unknown-eventname-string-eventid-string--this) method to set a custom event ID.
* Added a new Session `push` event that is emitted with the event data, name and ID when the [`Session#push`](./docs/api.md#sessionpush-data-unknown-eventname-string-eventid-string--this) method is called.
* Added the `Channel#state` property to have a safe namespace for keeping information attached to the channel.

### Changed

* Update the arguments for the [`Session#push`](./docs/api.md#sessionpush-data-unknown-eventname-string-eventid-string--this) and [`Channel#broadcast`](#channelbroadcast-data-unknown-eventname-string-options-object--this) methods and their corresponding emitted event callbacks to always have the event data first and event name as an optional argument second.
* Update the [`Channel#broadcast`](#channelbroadcast-data-unknown-eventname-string-options-object--this) method options TypeScript typings to explicitly mandate a `boolean` return-type instead of allowing any truthy or falsy value.
* Update the [`Channel#broadcast`](#channelbroadcast-data-unknown-eventname-string-options-object--this) method event name argument to be optional and default to `"message"` if not given.
* Update the [`Session#state`](./docs/api.md#sessionstate-) generic argument to default to a new `SessionState` interface that can be augmented via [declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) to override the session state type for all session objects without explicitly providing a generic argument to each reference to `Session`.
* Rename the Session and Channel `Events` interfaces to `SessionEvents` and `ChannelEvents` respectively and export them publicly allowing the user to properly type non-inlined event handler callback functions.

## 0.6.0 - 2021-10-28

### Added

* Added the [`Session#iterate`](./docs/api.md#sessioniterate-iterable-iterable--asynciterable-options--promisevoid) method that allows processing iterables and sending yielded values to the client as events.
* Added types for `Session` and `Channel` event listener callback function arguments.
* Added the ability to type `Session#state` using an optional generic argument for `createSession` and the `Session` constructor.

### Changed

* Rename the [`Session#stream`](./docs/api.md#sessionstream-stream-readable-options--promiseboolean) `event` option to `eventName`.

## 0.5.0 - 2021-07-17

### Added

* Added [broadcast channels](./docs/channels.md) that allow pushing events to multiple sessions at once.
* Added support for EventSource polyfills [`event-source-polyfill`](https://www.npmjs.com/package/event-source-polyfill) and [`eventsource-polyfill`](https://www.npmjs.com/package/eventsource-polyfill).
* Added the [`Session#state`](./docs/api.md#sessionstate-) property to have a safe namespace for keeping information attached to the session.

### Fixed

* Fixed TypeScript types for the [`Session#lastId`](./docs/api.md#sessionlastid-string) not being read-only.

## 0.4.0 - 2021-07-09

### Added

* Added an automated [keep-alive mechanism](./docs/api.md#new-sessionreq-incomingmessage-res-serverresponse-options--) that can be enabled or disable in the Session constructor options.
* Added the [`Session#isConnected`](#sessionisconnected-boolean) boolean property.

### Fixed

* Fixed an issue where installing the package using `npm` would throw an error mandating it be installed with `pnpm`.
