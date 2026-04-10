import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createGestureState,
  handleGesturePointerDown,
  handleGesturePointerUp,
} from '../src/gesture.js';

test('ignores second active touch pointer and keeps first pointer ownership', () => {
  let gesture = createGestureState();

  gesture = handleGesturePointerDown(gesture, {
    pointerType: 'touch',
    pointerId: 1,
    clientX: 10,
    clientY: 10,
  });

  gesture = handleGesturePointerDown(gesture, {
    pointerType: 'touch',
    pointerId: 2,
    clientX: 200,
    clientY: 200,
  });

  const secondPointerUp = handleGesturePointerUp(gesture, {
    pointerId: 2,
    clientX: 400,
    clientY: 200,
  });

  assert.equal(secondPointerUp.direction, null);
  assert.equal(secondPointerUp.gesture.pointerId, 1);
});

test('returns direction only for the active pointer when threshold is exceeded', () => {
  let gesture = createGestureState();

  gesture = handleGesturePointerDown(gesture, {
    pointerType: 'touch',
    pointerId: 9,
    clientX: 10,
    clientY: 10,
  });

  const result = handleGesturePointerUp(
    gesture,
    {
      pointerId: 9,
      clientX: 80,
      clientY: 15,
    },
    20,
  );

  assert.equal(result.direction, 'right');
  assert.equal(result.gesture.pointerId, null);
});
