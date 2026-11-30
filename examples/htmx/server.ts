import {join} from "node:path";
import {createSession} from "better-sse";
import express from "express";
import {getPublicDirPath} from "../utils";

const app = express();

app.use(express.static(getPublicDirPath(__dirname)));
app.use(
	"/htmx",
	express.static(join(__dirname, "../node_modules/htmx.org/dist"))
);

app.get("/sse", async (req, res) => {
	const session = await createSession(req, res, {
		// htmx swaps event data as HTML so do not serialize to JSON, just send as-is.
		serializer: (data) => String(data),
	});

	let count = 0;

	const timer = setInterval(() => {
		++count;

		session.push(`<li>${count}</li>`);
	}, 1000);

	session.on("disconnected", () => clearInterval(timer));
});

const PORT = process.env.PORT ?? 8080;

app.listen(PORT, () => {
	console.log(
		`Server listening. Open http://localhost:${PORT} in your browser.`
	);
});
