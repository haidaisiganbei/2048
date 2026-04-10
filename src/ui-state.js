export function resolveModalAfterMove(previousState, nextState) {
  if (!previousState.won && nextState.won && !nextState.keepPlaying) {
    return 'win';
  }

  if (nextState.over) {
    return 'lose';
  }

  return null;
}

export function resolveModalAfterContinue(state) {
  return state.over ? 'lose' : null;
}
