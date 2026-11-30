import { strictEqual, deepStrictEqual } from "assert";
import { menuItemsFor, MenuActions } from "../../source/Menu";

const i18n = (key: string) => key;

function spyActions(): MenuActions & { calls: string[] } {
	const calls: string[] = [];
	const record = (name: string) => () => { calls.push(name); };
	return {
		calls,
		open: record("open"),
		selectExisting: record("selectExisting"),
		copyTitle: record("copyTitle"),
		copyLink: record("copyLink"),
		copyAllLinks: record("copyAllLinks"),
		remove: record("remove"),
		blacklistSite: record("blacklistSite"),
		restore: record("restore"),
		restoreWindow: record("restoreWindow"),
		restoreDevice: record("restoreDevice"),
		batchSelect: record("batchSelect"),
		toggleOpen: record("toggleOpen"),
		refresh: record("refresh"),
		enterSelection: record("enterSelection"),
		clearHistory: record("clearHistory"),
	};
}

describe("menuItemsFor", () => {
	it("history menu items in order", () => {
		const items = menuItemsFor({ kind: "history", url: "https://a.com/", title: "A", canBlacklist: true }, i18n, spyActions());
		const titles = items.filter(item => !item.separator).map(item => item.title);
		deepStrictEqual(titles, [
			"menu_open", "menu_open_background", "menu_select_existing",
			"menu_copy_title", "menu_copy_link",
			"menu_remove", "menu_blacklist_site",
		]);
	});
	it("blacklist disabled for non-http url", () => {
		const items = menuItemsFor({ kind: "history", url: "chrome://x/", canBlacklist: false }, i18n, spyActions());
		const item = items.find(item => item.title === "menu_blacklist_site");
		strictEqual(item.enabled, false);
	});
	it("open action is wired", () => {
		const actions = spyActions();
		const items = menuItemsFor({ kind: "history", url: "https://a.com/" }, i18n, actions);
		items.find(item => item.title === "menu_open").click({} as MouseEvent);
		deepStrictEqual(actions.calls, ["open"]);
	});
	it("window shows collapse when open", () => {
		const items = menuItemsFor({ kind: "window", sessionId: "s", open: true }, i18n, spyActions());
		strictEqual(items.some(item => item.title === "menu_collapse"), true);
		strictEqual(items.some(item => item.title === "menu_expand"), false);
	});
	it("blank menu", () => {
		const items = menuItemsFor({ kind: "blank" }, i18n, spyActions());
		deepStrictEqual(items.map(item => item.title), ["menu_refresh", "menu_clear_history", "menu_enter_selection"]);
	});
});