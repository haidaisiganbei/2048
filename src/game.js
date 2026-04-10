export const GRID_SIZE = 4;
export const TARGET_TILE = 2048;

export function createEmptyGrid(size = GRID_SIZE) {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

export function listEmptyCells(grid) {
  const cells = [];

  grid.forEach((row, rowIndex) => {
    row.forEach((value, columnIndex) => {
      if (value === 0) {
        cells.push({ row: rowIndex, column: columnIndex });
      }
    });
  });

  return cells;
}

export function placeRandomTile(grid, random = Math.random) {
  const emptyCells = listEmptyCells(grid);

  if (emptyCells.length === 0) {
    return { grid: cloneGrid(grid), placedTile: null };
  }

  const nextGrid = cloneGrid(grid);
  const cellIndex = Math.floor(random() * emptyCells.length);
  const cell = emptyCells[cellIndex];
  const value = random() < 0.9 ? 2 : 4;

  nextGrid[cell.row][cell.column] = value;

  return {
    grid: nextGrid,
    placedTile: { ...cell, value },
  };
}

export function createInitialState(random = Math.random) {
  let state = {
    grid: createEmptyGrid(),
    score: 0,
    won: false,
    over: false,
    keepPlaying: false,
    lastMoveMoved: false,
    lastMoveScore: 0,
    mergedCells: [],
    placedTile: null,
  };

  state = {
    ...state,
    ...placeRandomTile(state.grid, random),
  };

  state = {
    ...state,
    ...placeRandomTile(state.grid, random),
  };

  return state;
}

export function applyMove(state, direction, random = Math.random) {
  const moveResult = moveGrid(state.grid, direction);

  if (!moveResult.moved) {
    return {
      ...state,
      grid: cloneGrid(state.grid),
      lastMoveMoved: false,
      lastMoveScore: 0,
      mergedCells: [],
      placedTile: null,
      over: isGameOver(state.grid),
    };
  }

  const { grid: gridWithTile, placedTile } = placeRandomTile(moveResult.grid, random);
  const won = state.won || hasTargetTile(gridWithTile);

  return {
    ...state,
    grid: gridWithTile,
    score: state.score + moveResult.scoreDelta,
    won,
    over: isGameOver(gridWithTile),
    lastMoveMoved: true,
    lastMoveScore: moveResult.scoreDelta,
    mergedCells: moveResult.mergedCells,
    placedTile,
  };
}

export function isGameOver(grid) {
  if (listEmptyCells(grid).length > 0) {
    return false;
  }

  return !['left', 'right', 'up', 'down'].some((direction) => moveGrid(grid, direction).moved);
}

export function moveGrid(grid, direction) {
  const normalizedGrid = orientGrid(grid, direction);
  let moved = false;
  let scoreDelta = 0;
  const mergedCells = [];

  const movedGrid = normalizedGrid.map((row, rowIndex) => {
    const { line, lineMoved, lineScore, mergedIndices } = collapseLine(row);
    moved = moved || lineMoved;
    scoreDelta += lineScore;
    mergedIndices.forEach((columnIndex) => {
      mergedCells.push(
        restorePosition({ row: rowIndex, column: columnIndex }, direction, grid.length),
      );
    });

    if (!lineMoved && boardsEqual([line], [normalizedGrid[rowIndex]])) {
      return row;
    }

    return line;
  });

  return {
    grid: restoreOrientation(movedGrid, direction),
    moved,
    scoreDelta,
    mergedCells,
  };
}

function collapseLine(line) {
  const tiles = line.filter((value) => value !== 0);
  const merged = [];
  const mergedIndices = [];
  let score = 0;

  for (let index = 0; index < tiles.length; index += 1) {
    const current = tiles[index];
    const next = tiles[index + 1];

    if (current !== undefined && current === next) {
      const mergedValue = current * 2;
      mergedIndices.push(merged.length);
      merged.push(mergedValue);
      score += mergedValue;
      index += 1;
    } else {
      merged.push(current);
    }
  }

  while (merged.length < line.length) {
    merged.push(0);
  }

  return {
    line: merged,
    lineMoved: !arraysEqual(line, merged),
    lineScore: score,
    mergedIndices,
  };
}

function orientGrid(grid, direction) {
  switch (direction) {
    case 'left':
      return cloneGrid(grid);
    case 'right':
      return grid.map((row) => [...row].reverse());
    case 'up':
      return transpose(grid);
    case 'down':
      return transpose(grid).map((row) => row.reverse());
    default:
      throw new Error(`Unsupported direction: ${direction}`);
  }
}

function restoreOrientation(grid, direction) {
  switch (direction) {
    case 'left':
      return grid;
    case 'right':
      return grid.map((row) => [...row].reverse());
    case 'up':
      return transpose(grid);
    case 'down':
      return transpose(grid.map((row) => [...row].reverse()));
    default:
      throw new Error(`Unsupported direction: ${direction}`);
  }
}

function restorePosition(position, direction, size) {
  switch (direction) {
    case 'left':
      return position;
    case 'right':
      return { row: position.row, column: size - 1 - position.column };
    case 'up':
      return { row: position.column, column: position.row };
    case 'down':
      return { row: size - 1 - position.column, column: position.row };
    default:
      throw new Error(`Unsupported direction: ${direction}`);
  }
}

function transpose(grid) {
  return grid[0].map((_, columnIndex) => grid.map((row) => row[columnIndex]));
}

function hasTargetTile(grid) {
  return grid.some((row) => row.some((value) => value >= TARGET_TILE));
}

function arraysEqual(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function boardsEqual(left, right) {
  return left.length === right.length && left.every((row, index) => arraysEqual(row, right[index]));
}
