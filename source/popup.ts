/************* source/popup.js - WHM Popup Entry Point Script *****************/
/**
 * @file This file is the entry point for Wrona History Menu Popup.
 * @copyright Copyright 2015 (c) Lukasz A.J. Wrona. All rights reserved.  This
 * file is distributed under the GNU General Public License version 3. See
 * LICENSE for details.
 * @author Lukasz A.J. Wrona (lukasz.andrzej.wrona@gmail.com)
 */

import ActionButton from "./ActionButton"
import Chrome from "./Chrome"
import DevicesButton from "./DevicesButton"
import Input from "./components/Input"
import Layer from "./components/Layer"
import MultiButton from "./components/MultiButton"
import Progressbar from "./components/Progressbar"
import Separator from "./components/Separator"
import ContextMenu from "./components/ContextMenu"
import ActionBar from "./components/ActionBar"
import ClearDialog from "./components/ClearDialog"
import SelectBox from "./components/SelectBox"
import Parent from "./components/Parent"
import Folder from "./components/Folder"
import WindowFolder, {WindowFolderInfo} from "./WindowFolder"
import TabButton, {TabButtonInfo} from "./TabButton"
import HistoryButton from "./HistoryButton"
import Root from "./components/Root"
import DeviceFolder from "./DeviceFolder"
import Node from "./components/Node"
import { I18n, Settings } from "./Settings"
import { menuItemsFor, MenuTarget, MenuActions } from "./Menu"
import Selection, { triState } from "./Selection"
import { BatchEntry, reopen, deleteEntries } from "./Batch"
import {
	px,
	groupBy,
	parseGlobs,
	removeDomain,
	removeProtocol,
	isInBackground,
	darkMode,
	processTitle,
	copyText
} from "./Utils"

let devicesButton : DevicesButton, deviceLayer : Layer;

const contextMenu = new ContextMenu();
const selection = new Selection();
const registry = new Map<string, { entry : BatchEntry, node : Node }>();
const leafBoxes : { box : SelectBox, key : string }[] = [];
const folderBoxes : { box : SelectBox, keys : string[] }[] = [];
let actionBar : ActionBar;
let clearDialog : ClearDialog;
let rootRef : Root;
let i18nGlobal : I18n;

// get time sectors for search
function timeSectors() {
	const now       = Date.now();
	const hour      = 1000 * 3600;
	const lastHour  = now - hour;
	const lastDay   = now - hour * 24;
	const yesterday = now - hour * 48;
	const lastWeek  = now - hour * 24 * 7;
	const prevWeek  = now - hour * 24 * 14;
	const lastMonth = now - hour * 24 * 30;
	const prevMonth = now - hour * 24 * 60;
	return [
		{ start: lastHour,  end: now,       i18n: "results_recently" },
		{ start: lastDay,   end: lastHour,  i18n: "results_today" },
		{ start: yesterday, end: lastDay,   i18n: "results_yesterday" },
		{ start: lastWeek,  end: yesterday, i18n: "results_this_week" },
		{ start: prevWeek,  end: lastWeek,  i18n: "results_last_week" },
		{ start: lastMonth, end: prevWeek,  i18n: "results_this_month" },
		{ start: prevMonth, end: lastMonth, i18n: "results_last_month" }
	];
}

class Token {
	_id : number
	_tokenFactory : TokenFactory
	constructor(tokenFactory : TokenFactory) {
		tokenFactory._id += 1;
		this._id           = tokenFactory._id;
		this._tokenFactory = tokenFactory;
	}
	get valid() {
		return this._id == this._tokenFactory._id;
	}
	valueOf() {
		return this.valid;
	}
}

class TokenFactory {
	_id : number
	constructor() {
		this._id = 0;
	}
}

const tokenFactory = new TokenFactory();
let selectedResult = 0;
let searchResults : HistoryButton[] = [];

const key = Object.freeze({
	arrowUp:   "ArrowUp",
	arrowDown: "ArrowDown",
	tab:       "Tab",
	enter:     "Enter"
});

window.addEventListener("keydown", e => {
	if ((e.key == key.arrowDown 
			|| e.key == key.tab && !e.shiftKey)
		&& selectedResult + 1 <
			searchResults.length) {
		searchResults[selectedResult].highlighted = false;
		selectedResult++;
		searchResults[selectedResult].highlighted = true;
		if (searchResults[selectedResult - 5]) {
			searchResults[selectedResult - 5].DOM.scrollIntoView();
		}
		e.preventDefault();
	} else if ((e.key == key.arrowUp 
			|| e.key == key.tab && e.shiftKey)
		&& selectedResult - 1 >= 0) {
		searchResults[selectedResult].highlighted = false;
		selectedResult--;
		searchResults[selectedResult].highlighted = true;
		if (searchResults[selectedResult - 5]) {
			searchResults[selectedResult - 5].DOM.scrollIntoView();
		}
		e.preventDefault();
	} else if (e.key == key.enter) {
		if (searchResults.length > 0) {
			// @ts-ignore synthetic event, not a real MouseEvent
			searchResults[selectedResult].click({
				preventDefault: () => e.preventDefault(),
				button: isInBackground(e) ? 1 : 0
			});
		}
	}
});

function urlFilter(settings : Settings) {
	const blacklist = parseGlobs(settings.filter.split("\n")).parsers;
	return (url : string) => !blacklist.some(match => match(url) || match(removeProtocol(url)));
}

function onSearch(deviceLayer : Layer, searchLayer : Layer, i18n : (key : string) => string, settings : Settings, value : string) {
	if (deviceLayer) {
		deviceLayer.visible = false;
		devicesButton.on    = false;
	}
	const token         = new Token(tokenFactory);
	selectedResult      = 0;
	searchResults       = [];
	searchLayer.visible = value.length > 0;
	searchLayer.clear();
	if (value.length > 0) {
		const progressbar = new Progressbar
		searchLayer.insert(progressbar);
		setTimeout(async () => {
			if (!token.valid) {
				return;
			}
			const filter = urlFilter(settings);
			const seen   = new Set<string>();
			for (const sector of timeSectors()) {
				const results = await chrome.history.search({
					text:      value,
					startTime: sector.start,
					endTime:   sector.end,
				})
				if (!token.valid) {
					return;
				}
				const fresh = results.filter(item => !seen.has(item.url) && filter(item.url));
				if (fresh.length) {
					fresh.forEach(item => seen.add(item.url));
					const nodes = fresh.map(result => {
						if (!settings.timer) {
							result.lastVisitTime = null;
						}
						return new HistoryButton(i18n, { ...result });
					});
					searchResults = [ ...searchResults, ...nodes ];
					searchLayer.insert(new Separator({title: i18n(sector.i18n)}))
					searchLayer.insert(nodes);
				}
			}
			if (!token.valid) {
				return;
			}
			if (searchResults.length > 0) {
				searchResults[0].highlighted = true;
			}
			searchLayer.remove(progressbar);
			if (searchLayer.children.length) {
				searchLayer.insert(new Separator({
					title: i18n("results_end")
				}));
			} else {
				searchLayer.insert(new Separator({
					title: i18n("results_nothing_found")
				}));
			}
		}, 500);
	}
}

function getMainLayer(sessions : Node[], history : Node[], i18n : (key : string) => string, settings : Settings) {
	if (sessions.length > 0) {
		sessions.unshift(new Separator({
			title: i18n("popup_recently_closed_tabs")
		}));
	}
	if (history.length > 0) {
		history.unshift(new Separator({
			title: i18n("popup_recent_history")
		}));
	}
	const children = settings.tabsFirst 
		? sessions.concat(history) 
		: history.concat(sessions);
	if (children.length == 0) {
		history.unshift(new Separator({
			title: i18n("results_nothing_found")
		}));
	}
	return new Layer({
		children: children,
		fadeInEnabled: false,
	});
}

function isFolder(node : chrome.bookmarks.BookmarkTreeNode) {
	return node.children !== undefined;
}

function isTitledBookmark(node : chrome.bookmarks.BookmarkTreeNode) {
	return node.url && node.title && node.title !== "";
}

function stripHash(url : string) {
	const index = url.indexOf("#");
	if (index === -1) {
		return url;
	} else {
		return url.substring(0, index);
	}
}

function getHash(url : string) {
	const index = url.indexOf("#");
	if (index === -1) {
		return "";
	} else {
		return url.substring(index);
	}
}

function urlToTitleMap(bookmarks : chrome.bookmarks.BookmarkTreeNode[]) {
	const urlToTitle = new Map<string, string>()
	function addAllChildren(node : chrome.bookmarks.BookmarkTreeNode) {
		if (isFolder(node)) {
			node.children.forEach(addAllChildren);
		} else if (isTitledBookmark(node)) {
			urlToTitle.set(node.url.toLowerCase(), node.title);
		}
	}
	bookmarks.forEach(addAllChildren);
	return urlToTitle;
}

function main(
		root : Root,
		sessions : Node[],
		devices : DeviceFolder[],
		history : HistoryButton[],
		stream : AsyncIterable<HistoryButton>,
		bookmarks : chrome.bookmarks.BookmarkTreeNode[],
		i18n : (key : string) => string, settings : Settings) {

	setupInteraction(root, i18n, settings);
	root.width  = settings.width || 0;
	root.height = settings.height || 0;
	const mainLayer = getMainLayer(sessions, history, i18n, settings)
	root.insert(mainLayer);
	const searchLayer = root.insert(new Layer({
		visible:  false,
		children: [new Separator({
			title: i18n("popup_search_history")
		})],
		fadeInEnabled: true,
	})) as Layer;
	const anchorClick = (url : string) => async (e : MouseEvent) => {
		const inBackground = isInBackground(e);
		await Chrome.tabs.openOrSelect(url, inBackground);
		if (!inBackground) {
			window.close();
		}
	}
	const mainButtons = new MultiButton({
		children: [
			new Input({
				placeholder: i18n("popup_search_history"),
				lockon:      true,
				change: value => onSearch(deviceLayer, searchLayer, i18n, settings, value ?? "")
			}),
			new ActionButton({
				title: "",
				tooltip: i18n("menu_enter_selection"),
				iconClass: "icon-select",
				click: () => enterSelection(),
			}),
			new ActionButton({
				title: "",
				tooltip: i18n("menu_clear_history"),
				iconClass: "icon-clear",
				click: () => clearDialog.show(),
			}),
			new ActionButton({
				title: "",
				tooltip: i18n("popup_history_manager"),
				iconClass: "icon-history",
				click: anchorClick(`chrome://history/`)
			}),
			new ActionButton({
				title: "",
				tooltip: i18n("popup_options"),
				iconClass: "icon-options",
				click: anchorClick(`chrome-extension://${chrome.runtime.id}/options.html`)
			})
		]
	});
	if (devices.length > 0) {
		deviceLayer = new Layer({
			visible:  false,
			children: devices,
			fadeInEnabled: false,
		});
		devicesButton = new DevicesButton({
			tooltip: i18n("popup_other_devices"),
			click(_e) {
				const visible = !deviceLayer.visible;
				deviceLayer.visible = visible;
				this.on = visible;
			}
		});
		root.insert(deviceLayer);
		mainButtons.insert(devicesButton, mainButtons.children[1]);
	}
	root.insert(mainButtons);
	sessions.forEach(registerTree);
	history.forEach(registerTree);
	devices.forEach(registerTree);
	const gen = (async function* nice() { yield* stream })();
	if ((settings.tabsFirst && settings.historyCount > 0) || settings.tabCount === 0) {
		async function fill(amount : number) {
			while (mainLayer.DOM.scrollTop + mainLayer.DOM.clientHeight >= (mainLayer.DOM.scrollHeight - amount)) {
				const {done, value : entry} = await gen.next();
				if (done) {
					break;
				}
				mainLayer.insert(entry as HistoryButton);
				registerTree(entry as HistoryButton);
			}
		}
		fill(100);
		mainLayer.DOM.addEventListener("scroll", () => fill(500));
	}
}

function processTab(settings: Settings, tab: chrome.tabs.Tab, lastModified?: number): TabButtonInfo {
	const {title: originalTitle, url, sessionId} = tab
	const title = processTitle1(settings, tab)
	return {
		title,
		originalTitle,
		lastModified: settings.timer ? lastModified : undefined,
		url,
		sessionId,
	}
}

function processWindow(settings: Settings, window: chrome.windows.Window, lastModified: number): WindowFolderInfo {
	return {
		sessionId : window.sessionId,
		tabs: window.tabs.map(tab => processTab(settings, tab)),
		fadeInEnabled : false,
		lastModified : settings.timer ? lastModified : undefined,
		open : settings.expand,
	}
}

function sessionToButton(i18n : I18n, settings : Settings, session : chrome.sessions.Session, titleMap : Map<string, string>) {
	if (session.tab) {
		const tabInfo = processTab(settings, session.tab, session.lastModified)
		const bookmarkedTitle = titleMap.get(session.tab.url.toLowerCase())
		return bookmarkedTitle ? new TabButton({...tabInfo, title: bookmarkedTitle}) : new TabButton(tabInfo)
	} else {
		return new WindowFolder(i18n, processWindow(settings, session.window, session.lastModified))
	}
}

async function getSessionNodes(i18n : I18n, settings : Settings, titleMap: Map<string, string>) : Promise<Node[]> {
	return (await Chrome.sessions.getRecent({ }))
		.slice(0, settings.tabCount | 0)
		.map(session => sessionToButton(i18n, settings, session, titleMap));
}

async function getDeviceNodes(i18n : I18n, settings : Settings, titleMap : Map<string, string>) {
	const devices = await Chrome.sessions.getDevices();
	return devices.map(({sessions, deviceName}) =>
		new DeviceFolder(i18n, {
			deviceName,
			children: sessions.map(session => sessionToButton(i18n, settings, session, titleMap))
		}));
}


function head<T>(collection : Iterable<T>) : T {
	// noinspection LoopStatementThatDoesntLoopJS
	for (const el of collection) {
		return el;
	}
	throw new Error("Collection was empty");
}

function auxiliaryTitle(titleGroups : Map<string, chrome.history.HistoryItem[]>, item : chrome.history.HistoryItem) : { title : string, aux? : string } {
	const title = item.title;
	const titleGroup = titleGroups.get(title);
	if (titleGroup) {
		const baseUrlGroups = groupBy([...titleGroup].map(item => stripHash(item.url)), id => id);
		// TODO: Query different
		if (baseUrlGroups.size === 1) { // base URL unique - good site
			if (head(baseUrlGroups.values()).length == 1) {
				return { title };
			} else {
				return { title, aux : getHash(item.url) };
			}
		} else { // Base URL different - trash site
			return { title, aux : removeDomain(item.url) };
		}
	} else { // no title
		return { title: item.url };
	}
}

function processTitle1(settings : Settings, item : { url? : string, title? : string }) {
	return settings.trimTitles ? processTitle(item.url, item.title) : item.title;
}

function last<T>(elements : T[]) : T | undefined {
	return elements[elements.length - 1];
}

async function* streamHistoryNodes(
		i18n : I18n,
		settings : Settings,
		titleMap : Map<string, string>,
		titleGroups : Map<string, chrome.history.HistoryItem[]>,
		seen : Set<string>,
		chunkStart : number,
		filter : (value : string) => boolean) {
	while (true) {
		const chunk = await chrome.history.search({
			text:       "",
			startTime:  chunkStart - 1000 * 3600 * 24 * 30,
			endTime:    chunkStart,
			maxResults: 50
		})
		if (chunk.length == 0) {
			break;
		}
		const nextStart = last(chunk).lastVisitTime;
		// a full chunk sharing one timestamp would re-query the same window forever
		chunkStart = nextStart < chunkStart ? nextStart : chunkStart - 1;
		for (const item of chunk) {
			if (seen.has(item.url)) {
				continue;
			}
			seen.add(item.url);
			
			if (!filter(item.url)) {
				continue;
			}

			// TODO: Post mortem updates to existing buttons
			// Set aux after ambiguity detected
			// This way we could have 1 function rather than 2
			let group = titleGroups.get(item.title);
			if (!group) {
				group = [];
				titleGroups.set(item.title, group);
			}
			group.push(item);

			const aux = auxiliaryTitle(titleGroups, item);
			let title = titleMap.get(item.url.toLowerCase())
			if (!title) {
				if (!item.title || item.title === "" || titleGroups.get(item.title).length > 0) {
					title = titleMap.get(stripHash(item.url.toLowerCase())) ?? processTitle1(settings, item);
				}
			}
			yield new HistoryButton(i18n, {
				...item,
				title,
				lastVisitTime : settings.timer ? item.lastVisitTime : undefined,
				preferSelect : settings.preferSelect,
				originalTitle : aux.title,
				aux : aux.aux
			})
		}
	}
}

async function getHistoryNodes(i18n : I18n, settings : Settings, titleMap : Map<string, string>) : Promise<{
		results : HistoryButton[],
		stream : AsyncIterable<HistoryButton>
	}> {
	if (settings.historyCount === 0) {
		return { results : [], stream : (async function* () {})() }
	}
	const timestamp = Date.now();
	let results : chrome.history.HistoryItem[]
	const seen = new Set<string>()
	const filter = urlFilter(settings);
	for (let i = 1; i < 10; ++i) {
		const preFilter = await chrome.history.search({
			text:       "",
			startTime:  timestamp - 1000 * 3600 * 24 * 30,
			endTime:    timestamp,
			maxResults: (settings.historyCount || 20) + (20 * i)
		})
		results = preFilter.filter(({url}) => filter(url));
		if (preFilter.length === results.length || results.length >= settings.historyCount) {
			break;
		}
	}
	results = results.slice(0, settings.historyCount)
	if (results.length === 0) {
		return { results : [], stream : (async function* () {})() }
	}
	for (const item of results) {
		seen.add(item.url);
	}
	const titleGroups = groupBy(results, ({title}) => title)
	const stream = streamHistoryNodes(i18n, settings, titleMap, titleGroups, seen, last(results).lastVisitTime, filter)
	return {
		results:
			results
			.map(item => {
				const aux = auxiliaryTitle(titleGroups, item);
				let title = titleMap.get(item.url.toLowerCase())
				if (!title) {
					if (!item.title || item.title === "" || titleGroups.get(item.title).length > 0) {
						title = titleMap.get(stripHash(item.url.toLowerCase())) ?? processTitle1(settings, item);
					}
				}
				return new HistoryButton(i18n, {
					...item,
					title,
					lastVisitTime : settings.timer ? item.lastVisitTime : undefined,
					preferSelect : settings.preferSelect,
					originalTitle : aux.title,
					aux : aux.aux
				})
			}),
		stream
	 }
}

function keyOf(node : Node) : string | undefined {
	if (node instanceof HistoryButton) return node.url;
	if (node instanceof TabButton) return node.sessionId;
	return undefined;
}

function collectTabKeys(node : Node) : string[] {
	if (node instanceof TabButton) return [node.sessionId];
	if (node instanceof Parent) return node.children.flatMap(collectTabKeys);
	return [];
}

function collectUrls(node : Node) : string[] {
	if (node instanceof HistoryButton || node instanceof TabButton) return [node.url];
	if (node instanceof Parent) return node.children.flatMap(collectUrls);
	return [];
}

function selectedEntries() : BatchEntry[] {
	return selection.keys()
		.map(key => registry.get(key)?.entry)
		.filter((entry) : entry is BatchEntry => !!entry);
}

function refreshSelectionUI() {
	for (const {box, key} of leafBoxes) {
		box.setState(selection.has(key) ? "all" : "none");
	}
	for (const {box, keys} of folderBoxes) {
		box.setState(triState(keys, selection));
	}
	if (actionBar) {
		actionBar.count(i18nGlobal("batch_selected").replace("{n}", String(selection.size)));
		actionBar.deleteEnabled(selectedEntries().some(entry => entry.kind === "history"));
	}
}

function enterSelection() {
	if (!selection.active) {
		selection.enter();
		document.body.classList.add("selecting");
		rootRef.insert(actionBar, rootRef.children[0]);
	}
	refreshSelectionUI();
}

function exitSelection() {
	selection.exit();
	document.body.classList.remove("selecting");
	if (actionBar.parent) {
		rootRef.remove(actionBar);
	}
	refreshSelectionUI();
}

function toggleKey(key : string) {
	enterSelection();
	selection.toggle(key);
	refreshSelectionUI();
}

function selectKeys(keys : string[]) {
	enterSelection();
	const all = triState(keys, selection) === "all";
	keys.forEach(key => all ? selection.remove(key) : selection.add(key));
	refreshSelectionUI();
}

function attachLeafBox(node : Node, key : string) {
	const box = new SelectBox(() => toggleKey(key));
	node.DOM.insertBefore(box.DOM, node.DOM.firstChild);
	leafBoxes.push({box, key});
}

function attachFolderBox(node : Node, keys : string[]) {
	const box = new SelectBox(() => selectKeys(keys));
	const title = node.DOM.firstChild as HTMLElement;
	title.insertBefore(box.DOM, title.firstChild);
	folderBoxes.push({box, keys});
}

function registerTree(node : Node) {
	if (node instanceof HistoryButton) {
		registry.set(node.url, {entry: {key: node.url, kind: "history", url: node.url}, node});
		attachLeafBox(node, node.url);
	} else if (node instanceof TabButton) {
		registry.set(node.sessionId, {entry: {key: node.sessionId, kind: "session", url: node.url, sessionId: node.sessionId}, node});
		attachLeafBox(node, node.sessionId);
	} else if (node instanceof WindowFolder) {
		attachFolderBox(node, collectTabKeys(node));
		node.children.forEach(registerTree);
	} else if (node instanceof DeviceFolder) {
		attachFolderBox(node, collectTabKeys(node));
		node.children.forEach(registerTree);
	} else if (node instanceof Parent) {
		node.children.forEach(registerTree);
	}
}

function removeNode(node : Node) {
	const key = keyOf(node);
	(node.parent as Parent)?.remove(node);
	if (key) {
		registry.delete(key);
		selection.remove(key);
	}
	refreshSelectionUI();
}

function batchDeps() {
	return {
		restore: (id : string) => Chrome.sessions.restore(id, false),
		openUrl: (url : string) => chrome.tabs.create({url, active: false}).then(() => {}),
		createWindow: (urls : string[]) => Chrome.windows.create(urls).then(() => {}),
		deleteUrl: (url : string) => chrome.history.deleteUrl({url}),
		onProgress: (done : number, total : number) =>
			actionBar.count(i18nGlobal("batch_progress").replace("{done}", String(done)).replace("{total}", String(total))),
		onItemDone: (entry : BatchEntry) => {
			const record = registry.get(entry.key);
			if (record) {
				removeNode(record.node);
			}
		},
	};
}

async function doReopen(newWindow : boolean) {
	const entries = selectedEntries();
	if (!entries.length) return;
	actionBar.busy(true);
	await reopen(entries, newWindow, batchDeps());
	window.close();
}

async function doDelete() {
	const entries = selectedEntries().filter(entry => entry.kind === "history");
	if (!entries.length) return;
	actionBar.busy(true);
	const result = await deleteEntries(entries, batchDeps());
	actionBar.busy(false);
	let message = i18nGlobal("batch_delete_done").replace("{n}", String(result.done));
	if (result.failed) {
		message += " · " + i18nGlobal("batch_failed").replace("{n}", String(result.failed));
	}
	actionBar.count(message);
	setTimeout(() => selection.size === 0 ? exitSelection() : refreshSelectionUI(), 1500);
}

async function doCopy() {
	const entries = selectedEntries();
	if (!entries.length) return;
	await copyText(entries.map(entry => entry.url).join("\n"));
	actionBar.count(i18nGlobal("batch_copy_done").replace("{n}", String(entries.length)));
	setTimeout(refreshSelectionUI, 1500);
}

async function removeHistory(node : HistoryButton) {
	await chrome.history.deleteUrl({url: node.url});
	removeNode(node);
}

async function blacklistSite(settings : Settings, node : Node, url : string) {
	const host = removeProtocol(url).split("/")[0];
	const pattern = host + "/*";
	if (!settings.filter.split("\n").some(line => line.trim() === pattern)) {
		settings.filter = (settings.filter ? settings.filter + "\n" : "") + pattern;
		await Chrome.settings.set("filter", settings.filter);
	}
	if (node instanceof HistoryButton) {
		removeNode(node);
	}
}

async function restoreDevice(node : Node) {
	if (!(node instanceof Parent)) return;
	for (const child of node.children) {
		if (child instanceof WindowFolder || child instanceof TabButton) {
			await Chrome.sessions.restore(child.sessionId, false);
		}
	}
}

function targetFor(node : Node) : MenuTarget {
	if (node instanceof HistoryButton) {
		return {kind: "history", url: node.url, title: node.title, canBlacklist: /^https?:/.test(node.url)};
	}
	if (node instanceof TabButton) {
		return {kind: "tab", url: node.url, title: node.title, sessionId: node.sessionId};
	}
	if (node instanceof WindowFolder) {
		return {kind: "window", sessionId: node.sessionId, open: node.open};
	}
	if (node instanceof DeviceFolder) {
		return {kind: "device"};
	}
	return {kind: "blank"};
}

function actionsFor(node : Node, settings : Settings) : MenuActions {
	return {
		open: (url, background) => {
			Chrome.tabs.openInCurrentTab(url, background).then(() => { if (!background) window.close(); });
		},
		selectExisting: url => {
			Chrome.tabs.openOrSelect(url, false).then(() => window.close());
		},
		copyTitle: title => copyText(title),
		copyLink: url => copyText(url),
		copyAllLinks: () => copyText(collectUrls(node).join("\n")),
		remove: () => { if (node instanceof HistoryButton) removeHistory(node); },
		blacklistSite: url => blacklistSite(settings, node, url),
		restore: (id, background) => { Chrome.sessions.restore(id, background); },
		restoreWindow: (id, background) => {
			Chrome.sessions.restore(id, background).then(() => { if (!background) window.close(); });
		},
		restoreDevice: () => restoreDevice(node),
		batchSelect: () => selectKeys(collectTabKeys(node)),
		toggleOpen: () => { if (node instanceof Folder) node.open = !node.open; },
		refresh: () => window.location.reload(),
		enterSelection: () => enterSelection(),
		clearHistory: () => clearDialog.show(),
	};
}

function setupInteraction(root : Root, i18n : I18n, settings : Settings) {
	rootRef = root;
	i18nGlobal = i18n;
	actionBar = new ActionBar(i18n, {
		reopen: () => doReopen(false),
		newWindow: () => doReopen(true),
		copy: () => doCopy(),
		delete: () => doDelete(),
		cancel: () => exitSelection(),
	});
	clearDialog = new ClearDialog(i18n, () => window.location.reload());
	document.body.addEventListener("contextmenu", e => {
		if (clearDialog.visible) {
			return;
		}
		const element = e.target as HTMLElement;
		if (element.closest("input, textarea")) {
			return;
		}
		e.preventDefault();
		const node = Node.fromDOM(element);
		if (!node) {
			return;
		}
		contextMenu.show(e.clientX, e.clientY, menuItemsFor(targetFor(node), i18n, actionsFor(node, settings)));
	});
	document.body.addEventListener("click", e => {
		const element = e.target as HTMLElement;
		if (element.closest(".SelectBox, .ActionBar, .ContextMenu, input, textarea")) {
			return;
		}
		const node = Node.fromDOM(element);
		if (!node) {
			return;
		}
		const key = keyOf(node);
		if (key && (e.ctrlKey || selection.active)) {
			e.preventDefault();
			e.stopPropagation();
			toggleKey(key);
		}
	}, true);
	window.addEventListener("keydown", e => {
		if (e.key === "Escape" && selection.active && !contextMenu.visible) {
			exitSelection();
		}
	});
}

function reserveSpace(settings : Settings) {
	document.body.style.minWidth = px(settings.width)
	document.body.style.minHeight = px(settings.height)
}

(async () => {
	const settings = await Chrome.fetch("defaults.json")
		.then(JSON.parse)
		.then(Chrome.settings.getReadOnly)
	const root = await Root.ready()
	Chrome.theme.updateTheme()
	root.setTheme(settings.theme || Chrome.getPlatform(), settings.animate, darkMode(settings));
	reserveSpace(settings)
	const i18n = await Chrome.getI18n(settings.lang);
	const bookmarks = await Chrome.bookmarks.getTree();
	const titleMap = urlToTitleMap(bookmarks);
	const [sessions, devices, {results: history, stream : historyStream}] = await Promise.all([
		getSessionNodes(i18n, settings, titleMap),
		getDeviceNodes(i18n, settings, titleMap),
		getHistoryNodes(i18n, settings, titleMap),
	])
	main(
		root,
		sessions,
		devices,
		history,
		historyStream,
		bookmarks,
		i18n,
		settings);
})();
