/** Pixel budget for the preview canvases. Phones and weak machines stay at 1:1. */

type NavigatorBudget = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function renderBudget() {
  const nav = navigator as NavigatorBudget;
  const narrow = window.matchMedia("(max-width: 900px)").matches;
  const low =
    narrow ||
    nav.connection?.saveData === true ||
    (nav.deviceMemory ?? 8) <= 4 ||
    (navigator.hardwareConcurrency ?? 8) <= 4;
  return {
    low,
    pixelRatio: low ? 1 : Math.min(window.devicePixelRatio || 1, 1.25),
  };
}
