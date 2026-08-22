export function getAccordionGrow(itemCount, expandRatio) {
  if (itemCount <= 1) return 1;
  const ratio = Math.min(Math.max(expandRatio, Math.max(1 / itemCount, 0.2)), 0.9);
  return ratio * (itemCount - 1) / (1 - ratio);
}
