export type ClearRange = "hour" | "day" | "week" | "all"

export const CLEAR_RANGES : ClearRange[] = ["hour", "day", "week", "all"]

export function rangeStart(range : ClearRange, now : number) : number {
	switch (range) {
		case "hour": return now - 3600 * 1000
		case "day":  return now - 24 * 3600 * 1000
		case "week": return now - 7 * 24 * 3600 * 1000
		default:     return 0
	}
}

export interface ClearDeps {
	deleteRange(startTime : number, endTime : number) : Promise<void>
	deleteAll() : Promise<void>
}

export async function performClear(range : ClearRange, now : number, deps : ClearDeps) : Promise<void> {
	if (range === "all") {
		await deps.deleteAll()
	} else {
		await deps.deleteRange(rangeStart(range, now), now)
	}
}