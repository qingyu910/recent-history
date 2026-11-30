import { MenuItemInfo } from "./components/MenuItem"
import { I18n } from "./Settings"

export interface MenuTarget {
	kind: "history" | "tab" | "window" | "device" | "blank"
	url?: string
	title?: string
	sessionId?: string
	open?: boolean
	canBlacklist?: boolean
}

export interface MenuActions {
	open(url: string, background: boolean): void
	selectExisting(url: string): void
	copyTitle(title: string): void
	copyLink(url: string): void
	copyAllLinks(): void
	remove(): void
	blacklistSite(url: string): void
	restore(sessionId: string, background: boolean): void
	restoreWindow(sessionId: string, background: boolean): void
	restoreDevice(): void
	batchSelect(): void
	toggleOpen(): void
	refresh(): void
	enterSelection(): void
	clearHistory(): void
}

const sep: MenuItemInfo = { separator: true };

export function menuItemsFor(target: MenuTarget, i18n: I18n, actions: MenuActions): MenuItemInfo[] {
	switch (target.kind) {
		case "history":
			return [
				{ title: i18n("menu_open"), click: () => actions.open(target.url, false) },
				{ title: i18n("menu_open_background"), click: () => actions.open(target.url, true) },
				{ title: i18n("menu_select_existing"), click: () => actions.selectExisting(target.url) },
				sep,
				{ title: i18n("menu_copy_title"), click: () => actions.copyTitle(target.title) },
				{ title: i18n("menu_copy_link"), click: () => actions.copyLink(target.url) },
				sep,
				{ title: i18n("menu_remove"), click: () => actions.remove() },
				{ title: i18n("menu_blacklist_site"), enabled: target.canBlacklist ?? false, click: () => actions.blacklistSite(target.url) },
			];
		case "tab":
			return [
				{ title: i18n("menu_restore"), click: () => actions.restore(target.sessionId, false) },
				{ title: i18n("menu_restore_background"), click: () => actions.restore(target.sessionId, true) },
				sep,
				{ title: i18n("menu_copy_title"), click: () => actions.copyTitle(target.title) },
				{ title: i18n("menu_copy_link"), click: () => actions.copyLink(target.url) },
			];
		case "window":
			return [
				{ title: i18n("menu_restore_window"), click: () => actions.restoreWindow(target.sessionId, false) },
				{ title: i18n("menu_restore_window_background"), click: () => actions.restoreWindow(target.sessionId, true) },
				sep,
				{ title: i18n("menu_batch_select"), click: () => actions.batchSelect() },
				{ title: i18n("menu_copy_all_links"), click: () => actions.copyAllLinks() },
				sep,
				{ title: i18n(target.open ? "menu_collapse" : "menu_expand"), click: () => actions.toggleOpen() },
			];
		case "device":
			return [
				{ title: i18n("menu_restore_device"), click: () => actions.restoreDevice() },
				{ title: i18n("menu_copy_all_links"), click: () => actions.copyAllLinks() },
			];
		default:
			return [
				{ title: i18n("menu_refresh"), click: () => actions.refresh() },
				{ title: i18n("menu_clear_history"), click: () => actions.clearHistory() },
				{ title: i18n("menu_enter_selection"), click: () => actions.enterSelection() },
			];
	}
}