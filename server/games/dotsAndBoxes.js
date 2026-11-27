export const DOTS_AND_BOXES_RULESET_VERSION = 1;

const BOX_ROWS = 3;
const BOX_COLUMNS = 3;
const HORIZONTAL_EDGES = (BOX_ROWS + 1) * BOX_COLUMNS;
const TOTAL_EDGES = HORIZONTAL_EDGES + BOX_ROWS * (BOX_COLUMNS + 1);

export function createDotsAndBoxesState() {
  return { edges: Array(TOTAL_EDGES).fill(0), boxes: Array(BOX_ROWS * BOX_COLUMNS).fill(0), scores: [0, 0], turnCount: 0, lastMove: null };
}

function boxEdges(row, column) {
  const horizontal = (edgeRow, edgeColumn) => edgeRow * BOX_COLUMNS + edgeColumn;
  const vertical = (edgeRow, edgeColumn) => HORIZONTAL_EDGES + edgeRow * (BOX_COLUMNS + 1) + edgeColumn;
  return [horizontal(row, column), horizontal(row + 1, column), vertical(row, column), vertical(row, column + 1)];
}

export function applyDotsAndBoxesMove(state, mark, edge) {
  if (mark !== 1 && mark !== 2) return { error: 'INVALID_ACTION', message: 'Invalid player.' };
  if (!Number.isInteger(edge) || edge < 0 || edge >= TOTAL_EDGES) return { error: 'INVALID_ACTION', message: 'Choose an available line.' };
  if (!Array.isArray(state?.edges) || state.edges.length !== TOTAL_EDGES || !Array.isArray(state?.boxes) || state.boxes.length !== BOX_ROWS * BOX_COLUMNS || !Array.isArray(state?.scores) || state.scores.length !== 2) return { error: 'INVALID_ACTION', message: 'The Dots and Boxes board is invalid.' };
  if (state.edges[edge]) return { error: 'INVALID_ACTION', message: 'That line is already drawn.' };

  const next = { ...state, edges: [...state.edges], boxes: [...state.boxes], scores: [...state.scores] };
  next.edges[edge] = mark;
  let claimed = 0;
  for (let row = 0; row < BOX_ROWS; row += 1) for (let column = 0; column < BOX_COLUMNS; column += 1) {
    const index = row * BOX_COLUMNS + column;
    if (!next.boxes[index] && boxEdges(row, column).every((boxEdge) => next.edges[boxEdge])) {
      next.boxes[index] = mark;
      next.scores[mark - 1] += 1;
      claimed += 1;
    }
  }
  next.turnCount = (next.turnCount || 0) + 1;
  next.lastMove = { edge, mark };
  const complete = next.turnCount === TOTAL_EDGES;
  return {
    state: next,
    completed: complete && next.scores[0] !== next.scores[1],
    draw: complete && next.scores[0] === next.scores[1],
    winnerMark: complete ? (next.scores[0] > next.scores[1] ? 1 : 2) : null,
    nextPlayerMark: claimed ? mark : mark === 1 ? 2 : 1,
  };
}
