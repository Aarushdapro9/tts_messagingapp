export const CONNECT_FOUR_RULESET_VERSION = 1;

const ROWS = 6;
const COLUMNS = 7;

export function createConnectFourState() {
  return { board: Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0)), turnCount: 0, winner: null, lastMove: null };
}

function countLine(board, row, column, mark, rowStep, columnStep) {
  let count = 0;
  let nextRow = row + rowStep;
  let nextColumn = column + columnStep;
  while (nextRow >= 0 && nextRow < ROWS && nextColumn >= 0 && nextColumn < COLUMNS && board[nextRow][nextColumn] === mark) {
    count += 1;
    nextRow += rowStep;
    nextColumn += columnStep;
  }
  return count;
}

function hasWinningLine(board, row, column, mark) {
  return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([rowStep, columnStep]) =>
    1 + countLine(board, row, column, mark, rowStep, columnStep) + countLine(board, row, column, mark, -rowStep, -columnStep) >= 4);
}

export function applyConnectFourMove(state, mark, column) {
  if (mark !== 1 && mark !== 2) return { error: 'INVALID_ACTION', message: 'Invalid player.' };
  if (!Number.isInteger(column) || column < 0 || column >= COLUMNS) return { error: 'INVALID_ACTION', message: 'Choose a column on the board.' };
  if (!Array.isArray(state?.board) || state.board.length !== ROWS || state.board.some((row) => !Array.isArray(row) || row.length !== COLUMNS || row.some((cell) => ![0, 1, 2].includes(cell)))) return { error: 'INVALID_ACTION', message: 'The Connect Four board is invalid.' };

  let row = ROWS - 1;
  while (row >= 0 && state.board[row][column]) row -= 1;
  if (row < 0) return { error: 'INVALID_ACTION', message: 'That column is full.' };

  const board = state.board.map((line) => [...line]);
  board[row][column] = mark;
  const turnCount = (state.turnCount || 0) + 1;
  const winner = hasWinningLine(board, row, column, mark) ? mark : null;
  return {
    state: { board, turnCount, winner, lastMove: { row, column, mark } },
    completed: Boolean(winner),
    draw: !winner && turnCount === ROWS * COLUMNS,
  };
}
