import Node from "./Node"
import { $ } from "../Utils"
import { I18n, I18nKey } from "../Settings"
import { ClearRange, CLEAR_RANGES, performClear } from "../Clear"

export default class ClearDialog extends Node {
	readonly #i18n : I18n
	readonly #select : HTMLSelectElement
	readonly #confirm : HTMLInputElement
	readonly #cancel : HTMLInputElement
	constructor(i18n : I18n, onDone : () => void) {
		super({ DOM: (() => {
			const title = $({ nodeName: "SPAN", className: "ClearDialogTitle", childNodes: [$(i18n("clear_title"))] }) as HTMLElement;
			const rangeLabel = $({ nodeName: "LABEL", className: "ClearDialogRange", childNodes: [$(i18n("clear_range"))] }) as HTMLElement;
			const select = $({ nodeName: "SELECT" }) as HTMLSelectElement;
			for (const range of CLEAR_RANGES) {
				const option = document.createElement("option");
				option.value = range;
				option.appendChild(document.createTextNode(i18n(("clear_range_" + range) as I18nKey)));
				select.appendChild(option);
			}
			rangeLabel.appendChild(select);
			const warning = $({ nodeName: "DIV", className: "ClearDialogWarning", childNodes: [$(i18n("clear_warning"))] }) as HTMLElement;
			const confirm = $({ nodeName: "INPUT", type: "button", className: "ClearDialogConfirm" }) as HTMLInputElement;
			confirm.value = i18n("clear_confirm");
			const cancel = $({ nodeName: "INPUT", type: "button", className: "ClearDialogCancel" }) as HTMLInputElement;
			cancel.value = i18n("clear_cancel");
			const buttons = $({ nodeName: "DIV", className: "ClearDialogButtons", childNodes: [cancel, confirm] }) as HTMLElement;
			const panel = $({ nodeName: "DIV", className: "ClearDialog", childNodes: [title, rangeLabel, warning, buttons] }) as HTMLElement;
			return $({ nodeName: "DIV", className: "ClearDialogScrim", childNodes: [panel] }) as HTMLElement;
		})() });
		this.#i18n = i18n;
		this.#select = this.DOM.querySelector("select") as HTMLSelectElement;
		this.#confirm = this.DOM.querySelector(".ClearDialogConfirm") as HTMLInputElement;
		this.#cancel = this.DOM.querySelector(".ClearDialogCancel") as HTMLInputElement;
		this.#confirm.addEventListener("click", () => this.#doClear(onDone));
		this.#cancel.addEventListener("click", () => this.hide());
	}
	show() {
		this.#confirm.disabled = false;
		this.#cancel.disabled = false;
		this.#confirm.value = this.#i18n("clear_confirm");
		document.body.appendChild(this.DOM);
		document.addEventListener("keydown", this.#onKey, true);
	}
	hide() {
		document.removeEventListener("keydown", this.#onKey, true);
		this.DOM.remove();
	}
	get visible() {
		return !!this.DOM.parentNode;
	}
	override click(e : MouseEvent) {
		if (e.target === this.DOM) {
			this.hide();
		}
	}
	async #doClear(onDone : () => void) {
		this.#confirm.disabled = true;
		this.#cancel.disabled = true;
		const range = this.#select.value as ClearRange;
		await performClear(range, Date.now(), {
			deleteRange: (startTime, endTime) => chrome.history.deleteRange({ startTime, endTime }),
			deleteAll: () => chrome.history.deleteAll(),
		});
		this.#confirm.value = this.#i18n("clear_done");
		setTimeout(onDone, 800);
	}
	#onKey = (e : KeyboardEvent) => {
		if (e.key === "Escape") {
			e.stopPropagation();
			this.hide();
		}
	}
}