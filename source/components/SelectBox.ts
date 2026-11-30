import Node from "./Node"
import { $ } from "../Utils"
import { TriState } from "../Selection"

const template = $({
	nodeName: "SPAN",
	className: "SelectBox"
});

export default class SelectBox extends Node {
	constructor(onClick: (e: MouseEvent) => void) {
		super({ DOM: template.cloneNode(true) as HTMLElement });
		this.#onClick = onClick;
	}
	readonly #onClick: (e: MouseEvent) => void
	override click(e: MouseEvent) {
		e.preventDefault();
		this.#onClick(e);
	}
	setState(state: TriState) {
		this.DOM.classList.toggle("checked", state === "all");
		this.DOM.classList.toggle("indeterminate", state === "some");
	}
}