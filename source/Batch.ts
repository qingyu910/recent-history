export interface BatchEntry {
	key: string
	kind: "history" | "session"
	url: string
	sessionId?: string
}

export interface BatchDeps {
	restore(sessionId: string): Promise<void>
	openUrl(url: string): Promise<void>
	createWindow(urls: string[]): Promise<void>
	deleteUrl(url: string): Promise<void>
	onProgress(done: number, total: number): void
	onItemDone(entry: BatchEntry): void
}

export interface BatchResult {
	done: number
	failed: number
}

export async function reopen(entries: BatchEntry[], newWindow: boolean, deps: BatchDeps): Promise<BatchResult> {
	if (newWindow) {
		await deps.createWindow(entries.map(entry => entry.url));
		entries.forEach(entry => deps.onItemDone(entry));
		return { done: entries.length, failed: 0 };
	}
	let done = 0;
	let failed = 0;
	for (const [index, entry] of entries.entries()) {
		deps.onProgress(index, entries.length);
		try {
			if (entry.kind === "session") {
				await deps.restore(entry.sessionId);
			} else {
				await deps.openUrl(entry.url);
			}
			done++;
			deps.onItemDone(entry);
		} catch {
			failed++;
		}
	}
	deps.onProgress(entries.length, entries.length);
	return { done, failed };
}

export async function deleteEntries(entries: BatchEntry[], deps: BatchDeps): Promise<BatchResult> {
	let done = 0;
	let failed = 0;
	for (const [index, entry] of entries.entries()) {
		deps.onProgress(index, entries.length);
		try {
			await deps.deleteUrl(entry.url);
			done++;
			deps.onItemDone(entry);
		} catch {
			failed++;
		}
	}
	deps.onProgress(entries.length, entries.length);
	return { done, failed };
}