import {suite as suiteChannelBroadcast} from "./suites/channel-broadcast";
import {suite as suiteSessionPush} from "./suites/session-push";

const checkOnly = process.argv.includes("--check");

async function main() {
	for (const suite of [suiteSessionPush, suiteChannelBroadcast]) {
		await suite.execute(checkOnly);
	}
}

main().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
