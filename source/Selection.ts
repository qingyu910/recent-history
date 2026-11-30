export type TriState = "all" | "some" | "none"

export default class Selection {
	#keys = new Set<string>()
	#active = false
	get active() {
		return this.#active;
	}
	get size() {
		return this.#keys.size;
	}
	enter() {
		this.#active = true;
	}
	exit() {
		this.#active = false;
		this.#keys.clear();
	}
	has(key: string) {
		return this.#keys.has(key);
	}
	add(key: string) {
		this.#keys.add(key);
	}
	remove(key: string) {
		this.#keys.delete(key);
	}
	toggle(key: string) {
		if (this.#keys.has(key)) {
			this.#keys.delete(key);
		} else {
			this.#keys.add(key);
		}
	}
	keys() {
		return [...this.#keys];
	}
}

export function triState(keys: string[], selection: Selection): TriState {
	if (!keys.length) {
		return "none";
	}
	let selected = 0;
	for (const key of keys) {
		if (selection.has(key)) {
			selected++;
		}
	}
	if (selected === 0) {
		return "none";
	}
	if (selected === keys.length) {
		return "all";
	}
	return "some";
}