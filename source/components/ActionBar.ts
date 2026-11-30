import Node from "./Node"
import { $ } from "../Utils"
import { I18n } from "../Settings"

export interface ActionBarHandlers {
	reopen(): void
	newWindow(): void
	copy(): void
	delete(): void
	cancel(): void
}

export default class ActionBar extends Node {
	readonly #count: HTMLElement
	readonly #delete: HTMLInputElement
	readonly #actionButtons: HTMLInputElement[]
	readonly #i18n: I18n
	constructor(i18n: I18n, handlers: ActionBarHandlers) {
		super({ DOM: (() => {
			const count = $({ nodeName: "SPAN", className: "ActionBarCount" }) as HTMLElement;
			const make = (label: string, handler: () => void, tooltip?: string) => {
				const button = $({ nodeName: "INPUT", type: "button" }) as HTMLInputElement;
				button.value = label;
				if (tooltip) {
					button.title = tooltip;
				}
				button.addEventListener("click", handler);
				return button;
			};
			const reopen    = make(i18n("batch_reopen"), handlers.reopen);
			const newWindow = make(i18n("batch_open_new_window"), handlers.newWindow, i18n("batch_new_window_hint"));
			const copy      = make(i18n("batch_copy"), handlers.copy);
			const del       = make(i18n("batch_delete"), handlers.delete);
			const cancel    = make(i18n("batch_cancel"), handlers.cancel);
			return $({
				nodeName: "DIV",
				className: "ActionBar",
				childNodes: [count, reopen, newWindow, copy, del, cancel]
			}) as HTMLElement;
		})() });
		this.#count = this.DOM.firstChild as HTMLElement;
		this.#delete = this.DOM.childNodes[4] as HTMLInputElement;
		this.#actionButtons = [
			this.DOM.childNodes[1],
			this.DOM.childNodes[2],
			this.DOM.childNodes[3],
			this.DOM.childNodes[4],
		] as HTMLInputElement[];
		this.#i18n = i18n;
	}
	count(text: string) {
		this.#count.textContent = text;
	}
	busy(value: boolean) {
		this.#actionButtons.forEach(button => button.disabled = value);
	}
	deleteEnabled(value: boolean) {
		this.#delete.disabled = !value;
		this.#delete.title = value ? "" : this.#i18n("batch_delete_unavailable");
	}
}