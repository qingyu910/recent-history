import { deepStrictEqual } from "assert";
import { reopen, deleteEntries, BatchEntry, BatchDeps } from "../../source/Batch";

function deps(overrides: Partial<BatchDeps> = {}) {
	const done: string[] = [];
	const base: BatchDeps = {
		restore: async id => { done.push("restore:" + id); },
		openUrl: async url => { done.push("open:" + url); },
		createWindow: async urls => { done.push("window:" + urls.join(",")); },
		deleteUrl: async url => { done.push("delete:" + url); },
		onProgress: () => {},
		onItemDone: entry => { done.push("done:" + entry.key); },
		...overrides,
	};
	return { base, done };
}

const entries: BatchEntry[] = [
	{ key: "s1", kind: "session", url: "https://a.com/", sessionId: "s1" },
	{ key: "https://b.com/", kind: "history", url: "https://b.com/" },
];

describe("Batch.reopen", () => {
	it("current window restores sessions and opens history in order", async () => {
		const { base, done } = deps();
		const result = await reopen(entries, false, base);
		deepStrictEqual(result, { done: 2, failed: 0 });
		deepStrictEqual(done, ["restore:s1", "done:s1", "open:https://b.com/", "done:https://b.com/"]);
	});
	it("new window creates one window with all urls", async () => {
		const { base, done } = deps();
		const result = await reopen(entries, true, base);
		deepStrictEqual(result, { done: 2, failed: 0 });
		deepStrictEqual(done, ["window:https://a.com/,https://b.com/", "done:s1", "done:https://b.com/"]);
	});
	it("counts failures and continues", async () => {
		const { base } = deps({ restore: async () => { throw new Error("x"); } });
		const result = await reopen(entries, false, base);
		deepStrictEqual(result, { done: 1, failed: 1 });
	});
});

describe("Batch.deleteEntries", () => {
	it("deletes each url", async () => {
		const { base, done } = deps();
		const result = await deleteEntries(entries, base);
		deepStrictEqual(result, { done: 2, failed: 0 });
		deepStrictEqual(done, ["delete:https://a.com/", "done:s1", "delete:https://b.com/", "done:https://b.com/"]);
	});
});