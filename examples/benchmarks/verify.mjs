import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {test} from "node:test";

test("both benchmark suites deliver a test event and exit", () => {
	const result = spawnSync(
		process.execPath,
		["--import", "tsx", "index.ts", "--check"],
		{
			cwd: new URL(".", import.meta.url),
			encoding: "utf8",
			timeout: 20000,
		}
	);

	assert.ifError(result.error);
	assert.equal(result.status, 0, result.stderr);
	assert.deepEqual(result.stdout.trim().split(/\r?\n/), [
		"Push events with sessions: better-sse verified (1 client(s))",
		"Push events with sessions: sse-channel verified (1 client(s))",
		"Push events with sessions: sse verified (1 client(s))",
		"Broadcast events with channels: better-sse verified (10 client(s))",
		"Broadcast events with channels: sse-channel verified (10 client(s))",
		"Broadcast events with channels: easy-server-sent-events verified (10 client(s))",
	]);
});
