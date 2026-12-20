/** Both flat and { value, change } metrics are returned by Umami versions. */
export function visitCount(metric: unknown): number | null {
	const value = metric && typeof metric === "object" && "value" in metric ? metric.value : metric;
	return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}
