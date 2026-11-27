// Server-authoritative rules for the lightweight two-player arcade games.
// Every function returns serialisable state only; hidden hands and fleets are
// projected for each viewer by projectClassicGameState below.
export const CLASSIC_GAMES_RULESET_VERSION = 1;

const other = (mark) => (mark === 1 ? 2 : 1);
const validMark = (mark) => mark === 1 || mark === 2;
const clone = (value) => structuredClone(value);
const inside = (row, column, size) => Number.isInteger(row) && Number.isInteger(column) && row >= 0 && column >= 0 && row < size && column < size;

export function createGomokuState() { return { board: Array.from({ length: 9 }, () => Array(9).fill(0)), moves: 0, lastMove: null }; }

export function applyGomokuMove(state, mark, row, column) {
  if (!validMark(mark) || !inside(row, column, 9) || state?.board?.[row]?.[column]) return { error: 'INVALID_ACTION', message: 'Choose an empty point on the board.' };
  const next = clone(state); next.board[row][column] = mark; next.moves += 1; next.lastMove = { row, column, mark };
  const wins = [[1, 0], [0, 1], [1, 1], [1, -1]].some(([dr, dc]) => {
    let total = 1;
    for (const direction of [-1, 1]) for (let step = 1; step < 5; step += 1) {
      const y = row + dr * step * direction; const x = column + dc * step * direction;
      if (!inside(y, x, 9) || next.board[y][x] !== mark) break;
      total += 1;
    }
    return total >= 5;
  });
  if (wins) return { state: next, completed: true, winnerMark: mark };
  if (next.moves === 81) return { state: next, draw: true };
  return { state: next, nextPlayerMark: other(mark) };
}

const reversiDirections = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
export function createReversiState() {
  const board = Array.from({ length: 8 }, () => Array(8).fill(0));
  board[3][3] = 2; board[3][4] = 1; board[4][3] = 1; board[4][4] = 2;
  return { board, moves: 0, lastMove: null };
}
function reversiFlips(board, mark, row, column) {
  if (!inside(row, column, 8) || board[row][column]) return [];
  const flips = [];
  for (const [dr, dc] of reversiDirections) {
    const line = []; let y = row + dr; let x = column + dc;
    while (inside(y, x, 8) && board[y][x] === other(mark)) { line.push([y, x]); y += dr; x += dc; }
    if (line.length && inside(y, x, 8) && board[y][x] === mark) flips.push(...line);
  }
  return flips;
}
function hasReversiMove(board, mark) { return board.some((line, row) => line.some((_, column) => reversiFlips(board, mark, row, column).length)); }
export function applyReversiMove(state, mark, row, column) {
  if (!validMark(mark) || !Array.isArray(state?.board)) return { error: 'INVALID_ACTION', message: 'The Reversi board is invalid.' };
  const flips = reversiFlips(state.board, mark, row, column);
  if (!flips.length) return { error: 'INVALID_ACTION', message: 'That move must capture at least one disk.' };
  const next = clone(state); next.board[row][column] = mark; flips.forEach(([y, x]) => { next.board[y][x] = mark; }); next.moves += 1; next.lastMove = { row, column, mark };
  const opponent = other(mark);
  if (hasReversiMove(next.board, opponent)) return { state: next, nextPlayerMark: opponent };
  if (hasReversiMove(next.board, mark)) return { state: next, nextPlayerMark: mark, message: 'Opponent has no move; play again.' };
  const scores = [1, 2].map((player) => next.board.flat().filter((cell) => cell === player).length);
  return { state: { ...next, scores }, completed: scores[0] !== scores[1], draw: scores[0] === scores[1], winnerMark: scores[0] === scores[1] ? null : scores[0] > scores[1] ? 1 : 2 };
}

export function createMancalaState() { return { pits: [Array(6).fill(4), Array(6).fill(4)], stores: [0, 0], turnCount: 0 }; }
function mancalaRing(state) { return [...state.pits[0], state.stores[0], ...state.pits[1], state.stores[1]]; }
function setMancalaRing(state, ring) { state.pits = [ring.slice(0, 6), ring.slice(7, 13)]; state.stores = [ring[6], ring[13]]; }
export function applyMancalaMove(state, mark, pit) {
  if (!validMark(mark) || !Number.isInteger(pit) || pit < 0 || pit > 5 || !state?.pits?.[mark - 1]?.[pit]) return { error: 'INVALID_ACTION', message: 'Choose a pit containing stones.' };
  const next = clone(state); const ring = mancalaRing(next); const start = mark === 1 ? pit : 7 + pit; let stones = ring[start]; ring[start] = 0; let position = start;
  while (stones) { position = (position + 1) % 14; if ((mark === 1 && position === 13) || (mark === 2 && position === 6)) continue; ring[position] += 1; stones -= 1; }
  const ownPit = mark === 1 ? position >= 0 && position <= 5 : position >= 7 && position <= 12;
  if (ownPit && ring[position] === 1) { const opposite = 12 - position; if (ring[opposite]) { const store = mark === 1 ? 6 : 13; ring[store] += ring[opposite] + 1; ring[position] = 0; ring[opposite] = 0; } }
  setMancalaRing(next, ring); next.turnCount += 1;
  if (!next.pits[0].some(Boolean) || !next.pits[1].some(Boolean)) {
    next.stores[0] += next.pits[0].reduce((total, value) => total + value, 0); next.stores[1] += next.pits[1].reduce((total, value) => total + value, 0); next.pits = [Array(6).fill(0), Array(6).fill(0)];
    return { state: next, completed: next.stores[0] !== next.stores[1], draw: next.stores[0] === next.stores[1], winnerMark: next.stores[0] === next.stores[1] ? null : next.stores[0] > next.stores[1] ? 1 : 2 };
  }
  return { state: next, nextPlayerMark: position === (mark === 1 ? 6 : 13) ? mark : other(mark) };
}

const checkerOwner = (piece) => piece ? (piece % 10) : 0;
const checkerDirections = (piece) => piece > 10 ? [-1, 1] : checkerOwner(piece) === 1 ? [-1] : [1];
export function createCheckersState() {
  const board = Array.from({ length: 8 }, () => Array(8).fill(0));
  for (let row = 0; row < 3; row += 1) for (let column = (row + 1) % 2; column < 8; column += 2) board[row][column] = 2;
  for (let row = 5; row < 8; row += 1) for (let column = (row + 1) % 2; column < 8; column += 2) board[row][column] = 1;
  return { board, moves: 0, continuation: null, lastMove: null };
}
function checkerMoves(board, mark, onlyFrom = null) {
  const moves = [];
  board.forEach((line, row) => line.forEach((piece, column) => {
    if (checkerOwner(piece) !== mark || (onlyFrom && (onlyFrom.row !== row || onlyFrom.column !== column))) return;
    checkerDirections(piece).forEach((dr) => [-1, 1].forEach((dc) => {
      const targetRow = row + dr; const targetColumn = column + dc;
      if (inside(targetRow, targetColumn, 8) && !board[targetRow][targetColumn]) moves.push({ from: { row, column }, to: { row: targetRow, column: targetColumn }, capture: null });
      const jumpRow = row + dr * 2; const jumpColumn = column + dc * 2;
      if (inside(jumpRow, jumpColumn, 8) && checkerOwner(board[targetRow]?.[targetColumn]) === other(mark) && !board[jumpRow][jumpColumn]) moves.push({ from: { row, column }, to: { row: jumpRow, column: jumpColumn }, capture: { row: targetRow, column: targetColumn } });
    }));
  }));
  return moves;
}
export function applyCheckersMove(state, mark, from, to) {
  if (!validMark(mark) || !inside(from?.row, from?.column, 8) || !inside(to?.row, to?.column, 8)) return { error: 'INVALID_ACTION', message: 'Choose a valid checker move.' };
  const legal = checkerMoves(state?.board || [], mark, state?.continuation || null); const captures = legal.filter((move) => move.capture); const allowed = captures.length ? captures : legal;
  const move = allowed.find((item) => item.from.row === from.row && item.from.column === from.column && item.to.row === to.row && item.to.column === to.column);
  if (!move) return { error: 'INVALID_ACTION', message: captures.length ? 'A capture is required.' : 'That checker cannot move there.' };
  const next = clone(state); let piece = next.board[from.row][from.column]; next.board[from.row][from.column] = 0; next.board[to.row][to.column] = piece;
  if (move.capture) next.board[move.capture.row][move.capture.column] = 0;
  if ((mark === 1 && to.row === 0) || (mark === 2 && to.row === 7)) { piece = mark + 10; next.board[to.row][to.column] = piece; }
  next.moves += 1; next.lastMove = { from, to, mark, capture: Boolean(move.capture) };
  const opponentPieces = next.board.flat().filter((cell) => checkerOwner(cell) === other(mark));
  const repeatedCaptures = move.capture ? checkerMoves(next.board, mark, to).filter((item) => item.capture) : [];
  if (repeatedCaptures.length) { next.continuation = to; return { state: next, nextPlayerMark: mark }; }
  next.continuation = null;
  if (!opponentPieces.length || !checkerMoves(next.board, other(mark)).length) return { state: next, completed: true, winnerMark: mark };
  return { state: next, nextPlayerMark: other(mark) };
}

const fleetTemplates = [
  ['0:0', '0:1', '0:2', '2:2', '3:2', '4:2', '6:4', '6:5', '6:6', '4:6', '5:6', '7:0', '7:1'],
  ['0:6', '1:6', '2:6', '4:0', '4:1', '4:2', '6:1', '6:2', '6:3', '1:0', '1:1', '7:6', '7:7'],
];
export function createSeaBattleState() { return { fleets: clone(fleetTemplates), shots: [[], []], misses: [[], []], turnCount: 0 }; }
export function applySeaBattleShot(state, mark, row, column) {
  if (!validMark(mark) || !inside(row, column, 8)) return { error: 'INVALID_ACTION', message: 'Choose a square on the sea grid.' };
  const next = clone(state); const target = other(mark) - 1; const key = `${row}:${column}`;
  if (next.shots[target].includes(key) || next.misses[target].includes(key)) return { error: 'INVALID_ACTION', message: 'You have already fired at that square.' };
  const hit = next.fleets[target].includes(key); (hit ? next.shots[target] : next.misses[target]).push(key); next.turnCount += 1;
  if (next.shots[target].length === next.fleets[target].length) return { state: next, completed: true, winnerMark: mark };
  return { state: next, nextPlayerMark: other(mark) };
}

const suits = ['hearts', 'diamonds', 'clubs', 'spades']; const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function cardDeck() { let seed = 198491317; const deck = suits.flatMap((suit) => ranks.map((rank) => `${rank}:${suit}`)); for (let index = deck.length - 1; index > 0; index -= 1) { seed = (seed * 1664525 + 1013904223) >>> 0; const pick = seed % (index + 1); [deck[index], deck[pick]] = [deck[pick], deck[index]]; } return deck; }
const cardInfo = (card) => { const [rank, suit] = card.split(':'); return { rank, suit }; };
export function createCrazyEightsState() { const deck = cardDeck(); const hands = [deck.splice(0, 7), deck.splice(0, 7)]; let top = deck.shift(); while (cardInfo(top).rank === '8') { deck.push(top); top = deck.shift(); } return { hands, deck, discard: [top], currentSuit: cardInfo(top).suit, turnCount: 0 }; }
export function applyCrazyEightsAction(state, mark, action, payload = {}) {
  if (!validMark(mark) || !state?.hands?.[mark - 1]) return { error: 'INVALID_ACTION', message: 'The card game is invalid.' };
  const next = clone(state); const hand = next.hands[mark - 1];
  if (action === 'DRAW') {
    if (!next.deck.length && next.discard.length > 1) next.deck = next.discard.splice(0, next.discard.length - 1).reverse();
    if (!next.deck.length) return { error: 'INVALID_ACTION', message: 'No cards remain to draw.' };
    hand.push(next.deck.shift()); next.turnCount += 1; return { state: next, nextPlayerMark: other(mark) };
  }
  if (action !== 'PLAY' || typeof payload.card !== 'string') return { error: 'INVALID_ACTION', message: 'Play a card or draw one.' };
  const index = hand.indexOf(payload.card); if (index < 0) return { error: 'INVALID_ACTION', message: 'That card is not in your hand.' };
  const card = cardInfo(payload.card); if (card.rank !== '8' && card.suit !== next.currentSuit) return { error: 'INVALID_ACTION', message: 'Match the suit or play an 8.' };
  if (card.rank === '8' && !suits.includes(payload.suit)) return { error: 'INVALID_ACTION', message: 'Choose the next suit.' };
  hand.splice(index, 1); next.discard.push(payload.card); next.currentSuit = card.rank === '8' ? payload.suit : card.suit; next.turnCount += 1;
  if (!hand.length) return { state: next, completed: true, winnerMark: mark };
  return { state: next, nextPlayerMark: other(mark) };
}

function targetScore(x, y) { const radius = Math.hypot(x, y); if (radius > 1) return 0; if (radius < .08) return 50; if (radius < .16) return 25; const sectorOrder = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]; const angle = (Math.atan2(y, x) + Math.PI * 2 + Math.PI / 20) % (Math.PI * 2); const base = sectorOrder[Math.floor(angle / (Math.PI * 2 / 20))]; return base * (radius > .83 ? 2 : radius > .58 && radius < .7 ? 3 : 1); }
export function createDartsState() { return { scores: [301, 301], turnStart: [301, 301], dartsThisTurn: 0, throws: [], turnCount: 0 }; }
export function applyDartsThrow(state, mark, x, y) {
  if (!validMark(mark) || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1.2 || Math.abs(y) > 1.2) return { error: 'INVALID_ACTION', message: 'Aim inside the dartboard.' };
  const next = clone(state); const score = targetScore(x, y); const scoreIndex = mark - 1; const remaining = next.scores[scoreIndex] - score; const bust = remaining < 0; next.scores[scoreIndex] = bust ? next.turnStart[scoreIndex] : remaining; next.throws.push({ mark, x, y, score: bust ? 0 : score, bust }); next.dartsThisTurn += 1; next.turnCount += 1;
  if (!bust && remaining === 0) return { state: next, completed: true, winnerMark: mark };
  if (bust || next.dartsThisTurn === 3) { next.dartsThisTurn = 0; next.turnStart[other(mark) - 1] = next.scores[other(mark) - 1]; return { state: next, nextPlayerMark: other(mark) }; }
  return { state: next, nextPlayerMark: mark };
}

function archeryScore(x, y) { const distance = Math.hypot(x, y); return distance < .12 ? 10 : distance < .25 ? 8 : distance < .4 ? 6 : distance < .58 ? 4 : distance < .78 ? 2 : 0; }
export function createArcheryState() { return { scores: [0, 0], arrowsThisTurn: 0, ends: 0, wind: .1, arrows: [], turnCount: 0 }; }
export function applyArcheryShot(state, mark, x, y) {
  if (!validMark(mark) || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1.2 || Math.abs(y) > 1.2) return { error: 'INVALID_ACTION', message: 'Aim inside the target.' };
  const next = clone(state); const driftedX = x + next.wind; const score = archeryScore(driftedX, y); next.scores[mark - 1] += score; next.arrows.push({ mark, x: driftedX, y, score }); next.arrowsThisTurn += 1; next.turnCount += 1;
  if (next.arrowsThisTurn < 3) return { state: next, nextPlayerMark: mark };
  next.arrowsThisTurn = 0; next.wind = Number((Math.sin(next.turnCount * 1.73) * .16).toFixed(3));
  if (mark === 2) next.ends += 1;
  if (next.ends >= 3) return { state: next, completed: next.scores[0] !== next.scores[1], draw: next.scores[0] === next.scores[1], winnerMark: next.scores[0] === next.scores[1] ? null : next.scores[0] > next.scores[1] ? 1 : 2 };
  return { state: next, nextPlayerMark: other(mark) };
}

export function createBasketballState() { return { scores: [0, 0], shots: [], turnCount: 0 }; }
export function applyBasketballShot(state, mark, x, y) {
  if (!validMark(mark) || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1.2 || Math.abs(y) > 1.2) return { error: 'INVALID_ACTION', message: 'Aim at the hoop.' };
  const distance = Math.hypot(x, y); const score = distance < .13 ? 3 : distance < .35 ? 2 : 0; const next = clone(state); next.scores[mark - 1] += score; next.shots.push({ mark, x, y, score }); next.turnCount += 1;
  if (next.scores[mark - 1] >= 21) return { state: next, completed: true, winnerMark: mark };
  return { state: next, nextPlayerMark: other(mark) };
}

const cupTargets = [[-.35, -.32], [0, -.32], [.35, -.32], [-.18, 0], [.18, 0], [0, .32]];
export function createCupPongState() { return { cups: [Array(6).fill(true), Array(6).fill(true)], hits: [], turnCount: 0 }; }
export function applyCupPongShot(state, mark, x, y) {
  if (!validMark(mark) || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1.2 || Math.abs(y) > 1.2) return { error: 'INVALID_ACTION', message: 'Aim at the cup rack.' };
  const next = clone(state); const target = other(mark) - 1; let closest = -1; let closestDistance = Infinity;
  cupTargets.forEach(([cupX, cupY], index) => { const distance = Math.hypot(x - cupX, y - cupY); if (distance < closestDistance) { closest = index; closestDistance = distance; } });
  const hit = closestDistance <= .19 && next.cups[target][closest]; if (hit) next.cups[target][closest] = false; next.hits.push({ mark, x, y, cup: hit ? closest : null }); next.turnCount += 1;
  if (!next.cups[target].some(Boolean)) return { state: next, completed: true, winnerMark: mark };
  return { state: next, nextPlayerMark: other(mark) };
}

export function projectClassicGameState(gameType, state, mark) {
  if (gameType === 'sea-battle') {
    const mine = mark - 1; const opponent = other(mark) - 1;
    return { turnCount: state.turnCount, ownFleet: state.fleets[mine], ownHits: state.shots[mine], ownMisses: state.misses[mine], opponentHits: state.shots[opponent], opponentMisses: state.misses[opponent], fleetSize: state.fleets[opponent].length };
  }
  if (gameType === 'crazy-eights') {
    return { hand: state.hands[mark - 1], opponentCount: state.hands[other(mark) - 1].length, deckCount: state.deck.length, discard: state.discard.at(-1), currentSuit: state.currentSuit, turnCount: state.turnCount };
  }
  return state;
}
