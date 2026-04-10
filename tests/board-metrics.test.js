import test from 'node:test';
import assert from 'node:assert/strict';

import { resolveBoardMetrics } from '../src/board-metrics.js';

test('reads pixel gap values from computed grid styles', () => {
  const metrics = resolveBoardMetrics({
    layerWidth: 480,
    columnGap: '16px',
    rowGap: '16px',
  });

  assert.deepEqual(metrics, {
    layerSize: 480,
    gap: 16,
  });
});

test('falls back to zero gap when computed style is not a pixel value', () => {
  const metrics = resolveBoardMetrics({
    layerWidth: 480,
    columnGap: 'normal',
    rowGap: '',
  });

  assert.deepEqual(metrics, {
    layerSize: 480,
    gap: 0,
  });
});
