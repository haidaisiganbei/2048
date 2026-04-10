import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateTileLayout, resolveTileGridPlacement } from '../src/layout.js';

test('calculates stable pixel positions for adjacent columns', () => {
  const firstTile = calculateTileLayout({
    layerSize: 480,
    gap: 16,
    gridSize: 4,
    row: 0,
    column: 0,
  });

  const secondTile = calculateTileLayout({
    layerSize: 480,
    gap: 16,
    gridSize: 4,
    row: 0,
    column: 1,
  });

  assert.equal(firstTile.size, 108);
  assert.equal(firstTile.left, 0);
  assert.equal(secondTile.left, 124);
  assert.equal(secondTile.top, 0);
});

test('maps tile coordinates onto the same 1-based grid lines as the board background', () => {
  assert.deepEqual(resolveTileGridPlacement({ row: 2, column: 3 }), {
    gridRow: '3',
    gridColumn: '4',
  });
});
