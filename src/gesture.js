export function createGestureState() {
  return {
    pointerId: null,
    start: null,
  };
}

export function handleGesturePointerDown(gesture, event) {
  if (event.pointerType === 'mouse' || gesture.pointerId !== null) {
    return gesture;
  }

  return {
    pointerId: event.pointerId,
    start: { x: event.clientX, y: event.clientY },
  };
}

export function handleGesturePointerUp(gesture, event, threshold) {
  if (!gesture.start || gesture.pointerId !== event.pointerId) {
    return { gesture, direction: null };
  }

  const deltaX = event.clientX - gesture.start.x;
  const deltaY = event.clientY - gesture.start.y;
  const nextGesture = createGestureState();

  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < threshold) {
    return { gesture: nextGesture, direction: null };
  }

  const direction = Math.abs(deltaX) > Math.abs(deltaY)
    ? (deltaX > 0 ? 'right' : 'left')
    : (deltaY > 0 ? 'down' : 'up');

  return {
    gesture: nextGesture,
    direction,
  };
}

export function handleGesturePointerCancel(gesture, event) {
  if (gesture.pointerId !== event.pointerId) {
    return gesture;
  }

  return createGestureState();
}
