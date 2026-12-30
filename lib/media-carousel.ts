/** Navigate to the next real slide start; widths need not be uniform. */
export function mediaScrollTarget(offsets: readonly number[], scrollLeft: number, maxScroll: number, direction: number, tolerance=2): number {
  const target=direction>0
    ? offsets.find(offset=>offset>scrollLeft+tolerance)??maxScroll
    : [...offsets].reverse().find(offset=>offset<scrollLeft-tolerance)??0;
  return Math.max(0,Math.min(maxScroll,target));
}
