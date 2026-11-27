import { Chess } from 'chess.js';

export const CHESS_RULESET_VERSION = 1;

export function createChessState() {
  const game = new Chess();
  return { fen: game.fen(), history: [], lastMove: null };
}

export function applyChessMove(state, mark, from, to, promotion = 'q') {
  if ((mark !== 1 && mark !== 2) || typeof state?.fen !== 'string' || !/^[a-h][1-8]$/.test(from || '') || !/^[a-h][1-8]$/.test(to || '')) return { error: 'INVALID_ACTION', message: 'Choose a legal chess move.' };
  let game;
  try { game = new Chess(state.fen); } catch { return { error: 'INVALID_ACTION', message: 'The chess position is invalid.' }; }
  if (game.turn() !== (mark === 1 ? 'w' : 'b')) return { error: 'INVALID_ACTION', message: 'It is not your colour to move.' };
  let move;
  try { move = game.move({ from, to, promotion: ['q', 'r', 'b', 'n'].includes(promotion) ? promotion : 'q' }); } catch { return { error: 'INVALID_ACTION', message: 'That chess move is not legal.' }; }
  if (!move) return { error: 'INVALID_ACTION', message: 'That chess move is not legal.' };
  const next = { fen: game.fen(), history: [...(state.history || []), move.san].slice(-80), lastMove: { from, to, san: move.san } };
  if (game.isCheckmate()) return { state: next, completed: true, winnerMark: mark };
  if (game.isDraw()) return { state: next, draw: true };
  return { state: next, nextPlayerMark: mark === 1 ? 2 : 1 };
}
