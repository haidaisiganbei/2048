export function calculateTileLayout({ layerSize, gap, gridSize, row, column }) {
  const size = (layerSize - gap * (gridSize - 1)) / gridSize;

  return {
    size,
    left: column * (size + gap),
    top: row * (size + gap),
  };
}

export function resolveTileGridPlacement({ row, column }) {
  return {
    gridRow: String(row + 1),
    gridColumn: String(column + 1),
  };
}
