import { GRID_SIZE, TARGET_TILE, applyMove, createInitialState } from './game.js';
import {
  createGestureState,
  handleGesturePointerCancel,
  handleGesturePointerDown,
  handleGesturePointerUp,
} from './gesture.js';
import { resolveTileGridPlacement } from './layout.js';
import { resolveModalAfterContinue, resolveModalAfterMove } from './ui-state.js';

const BEST_STORAGE_KEY = '2048-best-score';
const SWIPE_THRESHOLD = 28;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const scoreElement = document.querySelector('#score');
const bestElement = document.querySelector('#best');
const boardElement = document.querySelector('#board');
const boardBackgroundElement = document.querySelector('#board-background');
const tileLayerElement = document.querySelector('#tile-layer');
const restartButton = document.querySelector('#restart-button');
const overlayElement = document.querySelector('#status-overlay');
const statusKickerElement = document.querySelector('#status-kicker');
const statusTitleElement = document.querySelector('#status-title');
const statusDescriptionElement = document.querySelector('#status-description');
const statusActionsElement = document.querySelector('#status-actions');
const liveRegionElement = document.querySelector('#live-region');
const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);

const ui = {
  state: createInitialState(),
  bestScore: loadBestScore(),
  modal: null,
  moveLock: null,
  isLocked: false,
  gesture: createGestureState(),
};

buildBoardBackground();
bindEvents();
refreshBestScore();
scheduleRender();

function bindEvents() {
  window.addEventListener('keydown', handleKeydown, { passive: false });
  window.addEventListener('load', scheduleRender);
  window.addEventListener('resize', scheduleRender);
  restartButton.addEventListener('click', () => restartGame('开始新局。'));
  overlayElement.addEventListener('click', handleOverlayAction);
  boardElement.addEventListener('pointerdown', handlePointerDown);
  boardElement.addEventListener('pointerup', handlePointerUp);
  boardElement.addEventListener('pointercancel', handlePointerCancel);
  reducedMotionQuery.addEventListener('change', render);
}

function buildBoardBackground() {
  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => {
    const cell = document.createElement('div');
    cell.className = 'board-cell';
    return cell;
  });

  boardBackgroundElement.replaceChildren(...cells);
}

function handleKeydown(event) {
  const direction = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
  }[event.key];

  if (!direction) {
    return;
  }

  event.preventDefault();
  attemptMove(direction);
}

function handlePointerDown(event) {
  ui.gesture = handleGesturePointerDown(ui.gesture, event);
}

function handlePointerUp(event) {
  const result = handleGesturePointerUp(ui.gesture, event, SWIPE_THRESHOLD);
  ui.gesture = result.gesture;

  if (!result.direction) {
    return;
  }

  attemptMove(result.direction);
}

function handlePointerCancel(event) {
  ui.gesture = handleGesturePointerCancel(ui.gesture, event);
}

function handleOverlayAction(event) {
  const action = event.target.closest('[data-action]');

  if (!action) {
    return;
  }

  const actionType = action.dataset.action;

  if (actionType === 'continue') {
    ui.state = {
      ...ui.state,
      keepPlaying: true,
      lastMoveMoved: false,
      lastMoveScore: 0,
      mergedCells: [],
      placedTile: null,
    };
    ui.modal = resolveModalAfterContinue(ui.state);
    announce(ui.modal === 'lose' ? '棋盘已无可移动方向，游戏结束。' : '继续游戏。');
    render();
    boardElement.focus();
    return;
  }

  if (actionType === 'restart') {
    restartGame('新的一局已经开始。');
  }
}

function restartGame(message) {
  clearMoveLock();
  ui.state = createInitialState();
  ui.modal = null;
  announce(message);
  render();
  boardElement.focus();
}

function attemptMove(direction) {
  if (ui.isLocked || ui.modal === 'lose' || ui.modal === 'win') {
    return;
  }

  const previousState = ui.state;
  const nextState = applyMove(previousState, direction);

  if (!nextState.lastMoveMoved) {
    ui.modal = nextState.over ? 'lose' : ui.modal;
    announce(nextState.over ? '已经没有可移动的方向，游戏结束。' : '这次移动没有产生变化。');
    render();
    return;
  }

  ui.state = nextState;
  refreshBestScore();
  ui.modal = resolveModalAfterMove(previousState, nextState);

  if (ui.modal === 'win') {
    announce('你合成了 2048，可以继续挑战更高分。');
  } else if (ui.modal === 'lose') {
    announce('已经没有可移动的方向，游戏结束。');
  } else {
    announce(`得分增加 ${nextState.lastMoveScore}，当前分数 ${nextState.score}。`);
  }

  render();
  lockInput();
}

function lockInput() {
  clearMoveLock();
  ui.isLocked = true;
  ui.moveLock = window.setTimeout(() => {
    ui.isLocked = false;
    ui.moveLock = null;
  }, reducedMotionQuery.matches ? 32 : 170);
}

function clearMoveLock() {
  if (ui.moveLock !== null) {
    window.clearTimeout(ui.moveLock);
    ui.moveLock = null;
  }

  ui.isLocked = false;
}

function refreshBestScore() {
  ui.bestScore = Math.max(ui.bestScore, ui.state.score);
  bestElement.textContent = String(ui.bestScore);
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, String(ui.bestScore));
  } catch {
    // Ignore storage failures so gameplay still works in restricted contexts.
  }
}

function loadBestScore() {
  try {
    const stored = window.localStorage.getItem(BEST_STORAGE_KEY);
    const parsed = Number.parseInt(stored ?? '0', 10);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function announce(message) {
  liveRegionElement.textContent = message;
}

function render() {
  scoreElement.textContent = String(ui.state.score);
  bestElement.textContent = String(ui.bestScore);
  renderTiles();
  renderOverlay();
}

function scheduleRender() {
  window.requestAnimationFrame(render);
}

function renderTiles() {
  const mergedLookup = new Set(
    ui.state.mergedCells.map((cell) => `${cell.row}:${cell.column}`),
  );
  const tiles = [];

  ui.state.grid.forEach((row, rowIndex) => {
    row.forEach((value, columnIndex) => {
      if (value === 0) {
        return;
      }

      const tile = document.createElement('div');
      const coordinateKey = `${rowIndex}:${columnIndex}`;
      const placement = resolveTileGridPlacement({
        row: rowIndex,
        column: columnIndex,
      });
      tile.className = 'tile';
      tile.style.gridRow = placement.gridRow;
      tile.style.gridColumn = placement.gridColumn;
      tile.dataset.value = String(value);
      tile.dataset.digits = String(String(value).length);

      if (value > TARGET_TILE) {
        tile.dataset.super = 'true';
      }

      if (ui.state.placedTile?.row === rowIndex && ui.state.placedTile?.column === columnIndex) {
        tile.classList.add('tile--new');
      }

      if (mergedLookup.has(coordinateKey)) {
        tile.classList.add('tile--merged');
      }

      tile.textContent = String(value);
      tiles.push(tile);
    });
  });

  tileLayerElement.replaceChildren(...tiles);
}

function renderOverlay() {

  if (!ui.modal) {
    overlayElement.classList.add('is-hidden');
    overlayElement.setAttribute('aria-hidden', 'true');
    statusActionsElement.replaceChildren();
    return;
  }

  const actions = [];

  if (ui.modal === 'win') {
    statusKickerElement.textContent = 'Target Reached';
    statusTitleElement.textContent = '2048 已达成';
    statusDescriptionElement.textContent = '你可以继续冲高分，或者立刻重新开始。';
    actions.push(createModalButton('继续', 'continue', false));
    actions.push(createModalButton('重新开始', 'restart', true));
  }

  if (ui.modal === 'lose') {
    statusKickerElement.textContent = 'No Moves Left';
    statusTitleElement.textContent = '游戏结束';
    statusDescriptionElement.textContent = '棋盘已经塞满，而且四个方向都无法再产生变化。';
    actions.push(createModalButton('重新开始', 'restart', true));
  }

  statusActionsElement.replaceChildren(...actions);
  overlayElement.classList.remove('is-hidden');
  overlayElement.setAttribute('aria-hidden', 'false');
  window.requestAnimationFrame(() => {
    actions[0]?.focus();
  });
}

function createModalButton(label, action, primary) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.action = action;
  button.className = primary
    ? 'action-button action-button--primary'
    : 'action-button action-button--secondary';
  return button;
}
