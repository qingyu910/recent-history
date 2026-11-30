import { strictEqual } from "assert";
import Selection, { triState } from "../../source/Selection";

describe("Selection", () => {
	it("toggle and size", () => {
		const selection = new Selection();
		selection.toggle("a");
		selection.toggle("b");
		selection.toggle("a");
		strictEqual(selection.size, 1);
		strictEqual(selection.has("b"), true);
		strictEqual(selection.has("a"), false);
	});
	it("exit clears and deactivates", () => {
		const selection = new Selection();
		selection.enter();
		selection.add("a");
		strictEqual(selection.active, true);
		selection.exit();
		strictEqual(selection.active, false);
		strictEqual(selection.size, 0);
	});
	it("triState reflects none/some/all", () => {
		const selection = new Selection();
		strictEqual(triState(["a", "b"], selection), "none");
		selection.add("a");
		strictEqual(triState(["a", "b"], selection), "some");
		selection.add("b");
		strictEqual(triState(["a", "b"], selection), "all");
		strictEqual(triState([], selection), "none");
	});
});