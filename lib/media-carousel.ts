/** Read the active scroll axis without duplicating the responsive CSS breakpoint. */
export function mediaScrollMetrics(track: Pick<HTMLElement, 'scrollLeft' | 'scrollTop' | 'clientWidth' | 'clientHeight' | 'scrollWidth' | 'scrollHeight'>, vertical: boolean) {
  return vertical
    ? { position: track.scrollTop, viewport: track.clientHeight, extent: track.scrollHeight }
    : { position: track.scrollLeft, viewport: track.clientWidth, extent: track.scrollWidth };
}

/** Navigate to the next real slide start; slide widths or heights need not be uniform. */
export function mediaScrollTarget(offsets: readonly number[], position: number, maxScroll: number, direction: number, tolerance=2): number {
  const target=direction>0
    ? offsets.find(offset=>offset>position+tolerance)??maxScroll
    : [...offsets].reverse().find(offset=>offset<position-tolerance)??0;
  return Math.max(0,Math.min(maxScroll,target));
}
