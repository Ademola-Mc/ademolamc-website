// The Work page's cards keep the shape of their pictures, so they differ in height. Each card goes
// into the shortest column (the leftmost when they are about level), which packs them without gaps
// and keeps the page in the same order for the eye, the keyboard and screen readers.
export const ROW_UNIT = 4;
export function placeCards(heights, columns, gap) {
  const ends = Array(Math.max(1, columns)).fill(0);
  return heights.map(height => {
    const shortest = Math.min(...ends);
    const column = ends.findIndex(end => end <= shortest + 2);
    const span = Math.ceil((height + gap) / ROW_UNIT);
    const row = ends[column] + 1;
    ends[column] += span;
    return {
      column: column + 1,
      row,
      span
    };
  });
}
// The shape a card gives its picture. Very tall or very wide pictures are held to these limits so
// one upload can't take over the page.
export function pictureRatio(width, height, fallback = 3 / 2) {
  const ratio = Number(width) / Number(height);
  return Number.isFinite(ratio) && ratio > 0 ? Math.min(2.5, Math.max(9 / 16, ratio)) : fallback;
}
