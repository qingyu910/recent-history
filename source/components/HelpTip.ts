import Node from "./Node"
import { $ } from "../Utils"

const template = $({
	nodeName: "SPAN",
	className: "HelpTip",
	childNodes: [
		$({ nodeName: "SPAN", className: "HelpTipIcon", childNodes: [$("ⓘ")] }),
		$({ nodeName: "SPAN", className: "HelpTipBubble" })
	]
});

export default class HelpTip extends Node {
	constructor(text: string) {
		super({ DOM: template.cloneNode(true) as HTMLElement });
		const icon = this.DOM.firstChild as HTMLElement;
		icon.tabIndex = 0;
		(this.DOM.lastChild as HTMLElement).textContent = text;
	}
	override click(e: MouseEvent) {
		e.preventDefault();
		e.stopPropagation();
	}
}