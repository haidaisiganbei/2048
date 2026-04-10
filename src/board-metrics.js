function parsePixelValue(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function resolveBoardMetrics({ layerWidth, columnGap, rowGap }) {
  return {
    layerSize: layerWidth,
    gap: parsePixelValue(columnGap) || parsePixelValue(rowGap),
  };
}
