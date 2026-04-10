import test from 'node:test';
import assert from 'node:assert/strict';

import { resolveModalAfterContinue, resolveModalAfterMove } from '../src/ui-state.js';

test('prioritizes win modal on first reach even when move is also game over', () => {
  const previousState = { won: false };
  const nextState = { won: true, keepPlaying: false, over: true };

  const modal = resolveModalAfterMove(previousState, nextState);

  assert.equal(modal, 'win');
});

test('shows lose modal after continue when board is already over', () => {
  const modal = resolveModalAfterContinue({ over: true });
  assert.equal(modal, 'lose');
});
