import test from 'node:test';
import assert from 'node:assert/strict';

import { applyMove, isGameOver } from '../src/game.js';

function createRandomStub(values) {
  let index = 0;
  return () => {
    const value = values[index] ?? values[values.length - 1] ?? 0;
    index += 1;
    return value;
  };
}

test('merges pairs only once per move', () => {
  const state = {
    grid: [
      [2, 2, 2, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    score: 0,
    won: false,
    over: false,
    keepPlaying: false,
  };

  const next = applyMove(state, 'left', createRandomStub([0, 0]));

  assert.deepEqual(next.grid[0], [4, 4, 2, 0]);
  assert.equal(next.score, 8);
});

test('invalid move does not spawn a new tile or change score', () => {
  const state = {
    grid: [
      [2, 4, 8, 16],
      [32, 64, 128, 256],
      [512, 1024, 2, 4],
      [8, 16, 32, 64],
    ],
    score: 12,
    won: false,
    over: false,
    keepPlaying: false,
  };

  const next = applyMove(state, 'left', createRandomStub([0.5, 0.95]));

  assert.deepEqual(next.grid, state.grid);
  assert.equal(next.score, 12);
});

test('score accumulates merged tile values across the whole move', () => {
  const state = {
    grid: [
      [2, 2, 4, 4],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    score: 10,
    won: false,
    over: false,
    keepPlaying: false,
  };

  const next = applyMove(state, 'left', createRandomStub([0.99, 0.05]));

  assert.equal(next.score, 22);
  assert.deepEqual(next.grid[0], [4, 8, 0, 0]);
  assert.equal(next.placedTile.value, 2);
  assert.equal(next.grid.flat().filter((value) => value !== 0).length, 3);
});

test('detects loss when board is full and no moves remain', () => {
  const grid = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];

  assert.equal(isGameOver(grid), true);
});
