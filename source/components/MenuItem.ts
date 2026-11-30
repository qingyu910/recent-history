import Node from "./Node"
import { $ } from "../Utils"

export interface MenuItemInfo {
	title?: string
	click?: (e: MouseEvent) => void
	enabled?: boolean
	separator?: boolean
}

const template = $({
	nodeName: "DIV",
	className: "ContextMenuItem",
	childNodes: [$("")]
});

const separatorTemplate = $({
	nodeName: "DIV",
	className: "ContextMenuSeparator"
});

export default class MenuItem extends Node {
	readonly #click?: (e: MouseEvent) => void
	readonly #separator: boolean
	#enabled: boolean
	#highlighted: boolean
	constructor(info: MenuItemInfo) {
		super({ DOM: (info.separator ? separatorTemplate : template).cloneNode(true) as HTMLElement });
		this.#separator = info.separator ?? false;
		this.#click = info.click;
		this.enabled = info.enabled ?? true;
		this.#highlighted = false;
		if (!this.#separator) {
			this.title = info.title ?? "";
		}
	}
	override click(e: MouseEvent) {
		e.preventDefault();
		if (this.#enabled && this.#click) {
			this.#click(e);
		}
	}
	get isSeparator() {
		return this.#separator;
	}
	get title() {
		return this.DOM.firstChild.nodeValue;
	}
	set title(value: string) {
		this.DOM.firstChild.nodeValue = value;
	}
	get enabled() {
		return this.#enabled;
	}
	set enabled(value: boolean) {
		this.#enabled = value;
		this.DOM.classList.toggle("disabled", !value);
	}
	get highlighted() {
		return this.#highlighted;
	}
	set highlighted(value: boolean) {
		this.#highlighted = value;
		this.DOM.classList.toggle("highlighted", value);
	}
}