import { strictEqual, deepStrictEqual } from "assert";
import { rangeStart, performClear, ClearRange } from "../../source/Clear";

const NOW = 1_700_000_000_000;

describe("Clear.rangeStart", () => {
	it("hour/day/week offsets", () => {
		strictEqual(rangeStart("hour", NOW), NOW - 3600 * 1000);
		strictEqual(rangeStart("day", NOW), NOW - 24 * 3600 * 1000);
		strictEqual(rangeStart("week", NOW), NOW - 7 * 24 * 3600 * 1000);
		strictEqual(rangeStart("all", NOW), 0);
	});
});

describe("Clear.performClear", () => {
	it("all time calls deleteAll", async () => {
		const calls: string[] = [];
		await performClear("all", NOW, {
			deleteRange: async () => { calls.push("range"); },
			deleteAll: async () => { calls.push("all"); },
		});
		deepStrictEqual(calls, ["all"]);
	});
	it("ranged calls deleteRange with start and now", async () => {
		const calls: [number, number][] = [];
		await performClear("hour", NOW, {
			deleteRange: async (s, e) => { calls.push([s, e]); },
			deleteAll: async () => { calls.push([-1, -1]); },
		});
		deepStrictEqual(calls, [[NOW - 3600 * 1000, NOW]]);
	});
});