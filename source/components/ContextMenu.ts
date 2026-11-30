import Parent from "./Parent"
import MenuItem, { MenuItemInfo } from "./MenuItem"
import { $, px } from "../Utils"

const template = $({
	nodeName: "DIV",
	className: "ContextMenu"
});

export default class ContextMenu extends Parent {
	#items: MenuItem[] = []
	#highlighted = -1
	constructor() {
		super({ DOM: template.cloneNode(true) as HTMLElement, children: [], fadeInEnabled: false });
	}
	show(x: number, y: number, infos: MenuItemInfo[]) {
		this.dismiss();
		this.#items = infos.map(info => new MenuItem({
			...info,
			click: info.click ? e => { this.dismiss(); info.click(e); } : undefined
		}));
		this.insert(this.#items);
		document.body.appendChild(this.DOM);
		const width  = this.DOM.offsetWidth;
		const height = this.DOM.offsetHeight;
		this.DOM.style.left = px(Math.max(4, Math.min(x, window.innerWidth  - width  - 4)));
		this.DOM.style.top  = px(Math.max(4, Math.min(y, window.innerHeight - height - 4)));
		this.#highlighted = -1;
		document.addEventListener("keydown", this.#onKeyDown, true);
		document.addEventListener("mousedown", this.#onMouseDown, true);
		window.addEventListener("scroll", this.#onScroll, true);
		window.addEventListener("blur", this.#onBlur);
		window.addEventListener("resize", this.#onBlur);
	}
	dismiss() {
		if (!this.DOM.parentNode) {
			return;
		}
		document.removeEventListener("keydown", this.#onKeyDown, true);
		document.removeEventListener("mousedown", this.#onMouseDown, true);
		window.removeEventListener("scroll", this.#onScroll, true);
		window.removeEventListener("blur", this.#onBlur);
		window.removeEventListener("resize", this.#onBlur);
		this.DOM.remove();
		this.clear();
		this.#items = [];
		this.#highlighted = -1;
	}
	get visible() {
		return !!this.DOM.parentNode;
	}
	#selectable() {
		return this.#items.filter(item => !item.isSeparator && item.enabled);
	}
	#move(delta: number) {
		const items = this.#selectable();
		if (!items.length) {
			return;
		}
		const current = this.#highlighted >= 0 ? this.#items[this.#highlighted] : undefined;
		let index = current ? items.indexOf(current) : -1;
		index = (index + delta + items.length) % items.length;
		if (current) {
			current.highlighted = false;
		}
		const next = items[index];
		next.highlighted = true;
		this.#highlighted = this.#items.indexOf(next);
		next.DOM.scrollIntoView({ block: "nearest" });
	}
	#onKeyDown = (e: KeyboardEvent) => {
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			e.stopPropagation();
			this.#move(e.key === "ArrowDown" ? 1 : -1);
		} else if (e.key === "Enter") {
			e.preventDefault();
			e.stopPropagation();
			const item = this.#highlighted >= 0 ? this.#items[this.#highlighted] : this.#selectable()[0];
			if (item) {
				item.click({ preventDefault: () => {}, button: 0 } as MouseEvent);
			}
		} else if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			this.dismiss();
		}
	}
	#onMouseDown = (e: MouseEvent) => {
		if (!this.DOM.contains(e.target as globalThis.Node)) {
			this.dismiss();
		}
	}
	#onScroll = () => this.dismiss()
	#onBlur = () => this.dismiss()
}