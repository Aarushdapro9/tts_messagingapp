import {
  createId,
  expandMessage,
  findUser,
  getDatabase,
  noDatabaseWrite,
  updateDatabase,
  withoutPassword,
} from '../storage/store.js';
import {
  TIC_TAC_TOE_RULESET_VERSION,
  applyTicTacToeMove,
  createTicTacToeState,
} from '../games/ticTacToe.js';
import {
  CONNECT_FOUR_RULESET_VERSION,
  applyConnectFourMove,
  createConnectFourState,
} from '../games/connectFour.js';
import {
  DOTS_AND_BOXES_RULESET_VERSION,
  applyDotsAndBoxesMove,
  createDotsAndBoxesState,
} from '../games/dotsAndBoxes.js';
import {
  MINI_GOLF_RULESET_VERSION,
  applyMiniGolfShot,
  createMiniGolfState,
  getMiniGolfMap,
} from '../games/miniGolf.js';
import {
  ARCADE_RULESET_VERSION,
  applyEightBallShot,
  applyFillerMove,
  applyKnockoutPlan,
  applyWordHuntWord,
  createEightBallState,
  createFillerState,
  createKnockoutState,
  createWordHuntState,
} from '../games/arcadeGames.js';
import {
  CLASSIC_GAMES_RULESET_VERSION,
  applyArcheryShot,
  applyBasketballShot,
  applyCheckersMove,
  applyCrazyEightsAction,
  applyCupPongShot,
  applyDartsThrow,
  applyGomokuMove,
  applyMancalaMove,
  applyReversiMove,
  applySeaBattleShot,
  createArcheryState,
  createBasketballState,
  createCheckersState,
  createCrazyEightsState,
  createCupPongState,
  createDartsState,
  createGomokuState,
  createMancalaState,
  createReversiState,
  createSeaBattleState,
  projectClassicGameState,
} from '../games/classicGames.js';
import { CHESS_RULESET_VERSION, applyChessMove, createChessState } from '../games/chessGame.js';
import { expireGameInvitation, gameInvitationExpiresAt, hasGameInvitationExpired } from '../games/invitationExpiry.js';
import { hasActiveRestriction } from '../services/moderation.js';

const SCHEMA_VERSION = 1;
const MATCH_STATUSES = new Set(['CREATED', 'INVITED', 'ACTIVE', 'COMPLETED', 'DRAW', 'FORFEITED', 'EXPIRED', 'CANCELLED']);

function error(code, message, status = 400) {
  return { error: true, code, message, status };
}

function gameDefinition(gameType, mapId) {
  if (gameType === 'tic-tac-toe') return {
    rulesetVersion: TIC_TAC_TOE_RULESET_VERSION,
    gameConfig: { boardSize: 3 },
    createState: createTicTacToeState,
    inviteText: 'Tic-Tac-Toe invitation',
  };
  if (gameType === 'connect-four') return {
    rulesetVersion: CONNECT_FOUR_RULESET_VERSION,
    gameConfig: { rows: 6, columns: 7 },
    createState: createConnectFourState,
    inviteText: 'Connect Four invitation',
  };
  if (gameType === 'dots-and-boxes') return {
    rulesetVersion: DOTS_AND_BOXES_RULESET_VERSION,
    gameConfig: { rows: 3, columns: 3 },
    createState: createDotsAndBoxesState,
    inviteText: 'Dots and Boxes invitation',
  };
  if (gameType === 'chess') return {
    rulesetVersion: CHESS_RULESET_VERSION,
    gameConfig: { boardSize: 8, timed: false },
    createState: createChessState,
    inviteText: 'Chess invitation',
  };
  const classicGames = {
    gomoku: { name: 'Gomoku', state: createGomokuState, text: 'Gomoku invitation', config: { boardSize: 9 } },
    reversi: { name: 'Reversi', state: createReversiState, text: 'Reversi invitation', config: { boardSize: 8 } },
    mancala: { name: 'Mancala', state: createMancalaState, text: 'Mancala invitation', config: { pits: 6, startingStones: 4 } },
    checkers: { name: 'Checkers', state: createCheckersState, text: 'Checkers invitation', config: { boardSize: 8 } },
    'sea-battle': { name: 'Sea Battle', state: createSeaBattleState, text: 'Sea Battle invitation', config: { boardSize: 8, hiddenFleet: true } },
    'crazy-eights': { name: 'Crazy Eights', state: createCrazyEightsState, text: 'Crazy Eights invitation', config: { cardsPerPlayer: 7, hiddenHands: true } },
    darts: { name: 'Darts', state: createDartsState, text: 'Darts invitation', config: { startingScore: 301, dartsPerTurn: 3 } },
    archery: { name: 'Archery', state: createArcheryState, text: 'Archery invitation', config: { ends: 3, arrowsPerTurn: 3 } },
    basketball: { name: 'Basketball', state: createBasketballState, text: 'Basketball invitation', config: { targetScore: 21 } },
    'cup-pong': { name: 'Cup Pong', state: createCupPongState, text: 'Cup Pong invitation', config: { cups: 6 } },
  };
  const classic = classicGames[gameType];
  if (classic) return {
    rulesetVersion: CLASSIC_GAMES_RULESET_VERSION,
    gameConfig: { name: classic.name, ...classic.config },
    createState: classic.state,
    inviteText: classic.text,
  };
  if (gameType === 'mini-golf') {
    const map = getMiniGolfMap(mapId);
    if (!map) return null;
    return {
      rulesetVersion: MINI_GOLF_RULESET_VERSION,
      gameConfig: { mapId: map.id, mapName: map.name, theme: map.theme, holes: map.holes.length, course: map.holes, scoring: 'lowest-strokes' },
      createState: () => createMiniGolfState(map.id),
      inviteText: `Mini Golf: ${map.name}`,
    };
  }
  const arcadeGames = {
    knockout: { name: 'Knockout', state: createKnockoutState, text: 'Knockout invitation', description: 'Slide your seals and knock the other team out.' },
    'crazy-8-ball': { name: 'Crazy 8 Ball', state: createEightBallState, text: 'Crazy 8 Ball invitation', description: 'Pocket balls with a server-checked cue shot.' },
    'word-hunt': { name: 'Word Hunt', state: createWordHuntState, text: 'Word Hunt invitation', description: 'Find connected words on the shared board.' },
    filler: { name: 'Filler', state: createFillerState, text: 'Filler invitation', description: 'Claim the board by expanding your colour.' },
  };
  const arcade = arcadeGames[gameType];
  if (arcade) return {
    rulesetVersion: ARCADE_RULESET_VERSION,
    gameConfig: { name: arcade.name, description: arcade.description },
    createState: arcade.state,
    inviteText: arcade.text,
  };
  return null;
}

function canAccessMatch(match, userId) {
  return Boolean(match && (match.player1Id === userId || match.player2Id === userId));
}

function isDirectConversation(chat) {
  return Boolean(chat && !chat.isGroup && !chat.isGlobal && chat.users?.length === 2);
}

function matchResponse(database, match, viewerId = null) {
  const viewerRole = viewerId === match.player1Id ? 'CREATOR' : viewerId === match.player2Id ? 'INVITEE' : null;
  const viewerMark = viewerId === match.player1Id ? 1 : viewerId === match.player2Id ? 2 : null;
  return {
    id: match.id,
    conversationId: match.conversationId,
    gameType: match.gameType,
    schemaVersion: match.schemaVersion,
    rulesetVersion: match.rulesetVersion,
    physicsVersion: match.physicsVersion,
    player1: withoutPassword(findUser(database, match.player1Id)),
    player2: withoutPassword(findUser(database, match.player2Id)),
    viewerRole,
    activePlayerId: match.activePlayerId,
    status: match.status,
    currentTurn: match.currentTurn,
    revision: match.revision,
    gameConfig: match.gameConfig,
    authoritativeState: viewerMark ? projectClassicGameState(match.gameType, match.authoritativeState, viewerMark) : match.authoritativeState,
    winnerId: match.winnerId,
    createdAt: match.createdAt,
    updatedAt: match.updatedAt,
    completedAt: match.completedAt,
    expiresAt: match.expiresAt,
  };
}

function updateInviteMessage(database, match) {
  const message = database.messages.find((item) => item.type === 'game_invite' && item.gameId === match.id);
  if (!message) return;
  message.gameStatus = match.status;
  message.gameTurn = match.currentTurn;
  message.gameActivePlayerId = match.activePlayerId;
  message.gameWinnerId = match.winnerId || null;
  message.updatedAt = match.updatedAt;
}

function expireInviteIfNeeded(database, match, now = Date.now()) {
  if (!expireGameInvitation(match, now)) return false;
  updateInviteMessage(database, match);
  return true;
}

function advanceTimedWordHuntIfNeeded(database, match, now = Date.now()) {
  const state = match?.authoritativeState;
  // roundEndsAt is kept as a backwards-compatible fallback for matches that
  // started before separate player timers were introduced.
  const endsAt = state?.turnEndsAt || state?.roundEndsAt;
  if (match?.gameType !== 'word-hunt' || match.status !== 'ACTIVE' || !endsAt || new Date(endsAt).getTime() > now) return false;
  const turnPlayerMark = state.turnPlayerMark === 2 ? 2 : 1;
  const updatedAt = new Date(now).toISOString();
  if (turnPlayerMark === 1) {
    match.authoritativeState = {
      ...state,
      turnPlayerMark: 2,
      turnEndsAt: new Date(now + 120_000).toISOString(),
    };
    delete match.authoritativeState.roundEndsAt;
    match.activePlayerId = match.player2Id;
    match.updatedAt = updatedAt;
    match.revision += 1;
    updateInviteMessage(database, match);
    return true;
  }
  const scores = match.authoritativeState.scores || [0, 0];
  match.status = scores[0] === scores[1] ? 'DRAW' : 'COMPLETED';
  match.winnerId = scores[0] === scores[1] ? null : scores[0] > scores[1] ? match.player1Id : match.player2Id;
  match.activePlayerId = null;
  match.completedAt = updatedAt;
  match.updatedAt = updatedAt;
  match.revision += 1;
  updateInviteMessage(database, match);
  return true;
}

function resolveDirectConversation(database, chatId, userId) {
  const chat = database.chats.find((item) => item._id === chatId);
  if (!isDirectConversation(chat) || !chat.users.includes(userId)) return null;
  return chat;
}

function actionResult(database, match, viewerId) {
  return { match: matchResponse(database, match, viewerId) };
}

function sendResult(res, result, successStatus = 200) {
  if (result?.error) return res.status(result.status).json({ code: result.code, message: result.message });
  return res.status(successStatus).json(result);
}

export const createMatch = async (req, res) => {
  const { chatId, gameType, mapId } = req.body;
  const game = gameDefinition(gameType, mapId);
  if (!game) {
    return sendResult(res, error('INVALID_ACTION', 'That game is not available.'));
  }
  if (!chatId) return sendResult(res, error('INVALID_ACTION', 'Choose a private conversation.'));

  const result = await updateDatabase((database) => {
    const requester = findUser(database, req.rootUserId);
    if (database.settings?.featureFlags?.games === false) {
      return noDatabaseWrite(error('GAMES_DISABLED', 'Games are temporarily unavailable.', 503));
    }
    if (hasActiveRestriction(requester, 'matchmakingRestrictedUntil')) {
      return noDatabaseWrite(error('MATCHMAKING_RESTRICTED', 'Your account is temporarily restricted from starting games.', 403));
    }
    const chat = resolveDirectConversation(database, chatId, req.rootUserId);
    if (!chat) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Games are available in private two-person conversations only.', 403));
    const opponentId = chat.users.find((id) => id !== req.rootUserId);
    if (!findUser(database, opponentId)) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'The other player is unavailable.', 404));

    const nowTime = Date.now();
    const now = new Date(nowTime).toISOString();
    const match = {
      id: createId(),
      conversationId: chatId,
      gameType,
      schemaVersion: SCHEMA_VERSION,
      rulesetVersion: game.rulesetVersion,
      physicsVersion: null,
      player1Id: req.rootUserId,
      player2Id: opponentId,
      activePlayerId: null,
      status: 'INVITED',
      currentTurn: 0,
      revision: 0,
      gameConfig: game.gameConfig,
      authoritativeState: game.createState(),
      winnerId: null,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      expiresAt: gameInvitationExpiresAt(nowTime),
    };
    database.games.push(match);
    const invite = {
      _id: createId(),
      sender: req.rootUserId,
      chatId,
      type: 'game_invite',
      gameId: match.id,
      gameType: match.gameType,
      gameStatus: match.status,
      gameTurn: 0,
      gameActivePlayerId: null,
      gameWinnerId: null,
      message: game.inviteText,
      createdAt: now,
      updatedAt: now,
      deliveredAt: now,
      scheduledFor: null,
      expiresAt: null,
    };
    database.messages.push(invite);
    chat.latestMessage = invite._id;
    chat.updatedAt = now;
    return { match: matchResponse(database, match, req.rootUserId), invite: expandMessage(database, invite) };
  });
  return sendResult(res, result, 201);
};

export const getMatch = async (req, res) => {
  const database = await getDatabase();
  const match = database.games.find((item) => item.id === req.params.matchId);
  if (!canAccessMatch(match, req.rootUserId)) return sendResult(res, error('NOT_A_PARTICIPANT', 'Match not found.', 404));
  if (hasGameInvitationExpired(match)) {
    const result = await updateDatabase((currentDatabase) => {
      const currentMatch = currentDatabase.games.find((item) => item.id === req.params.matchId);
      if (!canAccessMatch(currentMatch, req.rootUserId)) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Match not found.', 404));
      expireInviteIfNeeded(currentDatabase, currentMatch);
      return actionResult(currentDatabase, currentMatch, req.rootUserId);
    });
    return sendResult(res, result);
  }
  if (advanceTimedWordHuntIfNeeded(database, match)) {
    const result = await updateDatabase((currentDatabase) => {
      const currentMatch = currentDatabase.games.find((item) => item.id === req.params.matchId);
      if (!canAccessMatch(currentMatch, req.rootUserId)) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Match not found.', 404));
      advanceTimedWordHuntIfNeeded(currentDatabase, currentMatch);
      return actionResult(currentDatabase, currentMatch, req.rootUserId);
    });
    return sendResult(res, result);
  }
  return res.status(200).json({ match: matchResponse(database, match, req.rootUserId) });
};

export const getConversationMatches = async (req, res) => {
  const database = await getDatabase();
  const chat = resolveDirectConversation(database, req.params.conversationId, req.rootUserId);
  if (!chat) return sendResult(res, error('NOT_A_PARTICIPANT', 'Conversation not found.', 404));
  const hasExpiredInvitation = database.games.some((match) => match.conversationId === chat._id && canAccessMatch(match, req.rootUserId) && hasGameInvitationExpired(match));
  if (hasExpiredInvitation) {
    const result = await updateDatabase((currentDatabase) => {
      const currentChat = resolveDirectConversation(currentDatabase, req.params.conversationId, req.rootUserId);
      if (!currentChat) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Conversation not found.', 404));
      currentDatabase.games
        .filter((match) => match.conversationId === currentChat._id && canAccessMatch(match, req.rootUserId))
        .forEach((match) => expireInviteIfNeeded(currentDatabase, match));
      const matches = currentDatabase.games
        .filter((match) => match.conversationId === currentChat._id && canAccessMatch(match, req.rootUserId))
        .sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))
        .map((match) => matchResponse(currentDatabase, match, req.rootUserId));
      return { matches };
    });
    return sendResult(res, result);
  }
  const matches = database.games
    .filter((match) => match.conversationId === chat._id && canAccessMatch(match, req.rootUserId))
    .sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))
    .map((match) => matchResponse(database, match, req.rootUserId));
  return res.status(200).json({ matches });
};

function publicGameSummary(database, userId) {
  const matches = database.games.filter((match) => match.player1Id === userId || match.player2Id === userId);
  const resolved = matches.filter((match) => ['COMPLETED', 'DRAW', 'FORFEITED'].includes(match.status));
  const wins = resolved.filter((match) => match.winnerId === userId).length;
  const draws = resolved.filter((match) => match.status === 'DRAW').length;
  const byGame = Object.fromEntries([...new Set(resolved.map((match) => match.gameType))].map((gameType) => {
    const games = resolved.filter((match) => match.gameType === gameType);
    return [gameType, { played: games.length, wins: games.filter((match) => match.winnerId === userId).length }];
  }));
  const history = resolved
    .sort((first, second) => new Date(second.completedAt || second.updatedAt) - new Date(first.completedAt || first.updatedAt))
    .slice(0, 5)
    .map((match) => ({ id: match.id, gameType: match.gameType, status: match.status, won: match.winnerId === userId, draw: match.status === 'DRAW', completedAt: match.completedAt || match.updatedAt }));
  return { played: resolved.length, wins, losses: Math.max(0, resolved.length - wins - draws), draws, byGame, history };
}

export const getGameProfile = async (req, res) => {
  const database = await getDatabase();
  const user = findUser(database, req.params.userId);
  if (!user) return sendResult(res, error('NOT_FOUND', 'Profile not found.', 404));
  return res.status(200).json({ stats: publicGameSummary(database, user._id) });
};

export const getGameLeaderboard = async (req, res) => {
  const database = await getDatabase();
  const leaderboard = database.users
    .map((user) => ({ id: user._id, name: user.name, profilePic: user.profilePic, ...publicGameSummary(database, user._id) }))
    .filter((entry) => entry.played)
    .sort((first, second) => second.wins - first.wins || second.played - first.played || first.name.localeCompare(second.name))
    .slice(0, 20)
    .map(({ id, name, profilePic, played, wins, draws }) => ({ id, name, profilePic, played, wins, draws }));
  return res.status(200).json({ leaderboard });
};

function respondToInvite(status) {
  return async (req, res) => {
    const result = await updateDatabase((database) => {
      const match = database.games.find((item) => item.id === req.params.matchId);
      if (!canAccessMatch(match, req.rootUserId)) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Match not found.', 404));
      if (match.player2Id !== req.rootUserId) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Only the invited player can respond.', 403));
      if (expireInviteIfNeeded(database, match)) return error('INVITATION_EXPIRED', 'This game invitation expired after one hour.', 409);
      if (match.status !== 'INVITED') return noDatabaseWrite(error('INVALID_ACTION', 'This invitation has already been answered.', 409));

      const now = new Date().toISOString();
      match.status = status;
      match.activePlayerId = status === 'ACTIVE' ? match.player1Id : null;
      if (status === 'ACTIVE' && match.gameType === 'word-hunt') {
        match.authoritativeState = {
          ...match.authoritativeState,
          startedAt: now,
          turnPlayerMark: 1,
          turnEndsAt: new Date(Date.now() + 120_000).toISOString(),
        };
        delete match.authoritativeState.roundEndsAt;
      }
      match.updatedAt = now;
      match.revision += 1;
      updateInviteMessage(database, match);
      return actionResult(database, match, req.rootUserId);
    });
    return sendResult(res, result);
  };
}

export const acceptMatch = respondToInvite('ACTIVE');
export const declineMatch = respondToInvite('CANCELLED');

function applyMatchAction(match, mark, actionType, payload = {}) {
  const state = match.authoritativeState;
  if (match.gameType === 'tic-tac-toe') return actionType === 'MOVE' ? applyTicTacToeMove(state, mark, payload.cell) : { error: 'INVALID_ACTION', message: 'Choose a valid Tic-Tac-Toe move.' };
  if (match.gameType === 'connect-four') return actionType === 'DROP' ? applyConnectFourMove(state, mark, payload.column) : { error: 'INVALID_ACTION', message: 'Choose a Connect Four column.' };
  if (match.gameType === 'dots-and-boxes') return actionType === 'EDGE' ? applyDotsAndBoxesMove(state, mark, payload.edge) : { error: 'INVALID_ACTION', message: 'Choose an available line.' };
  if (match.gameType === 'mini-golf') return actionType === 'SHOT' ? applyMiniGolfShot(state, mark, payload) : { error: 'INVALID_ACTION', message: 'Choose a valid Mini Golf shot.' };
  if (match.gameType === 'filler') return actionType === 'COLOR' ? applyFillerMove(state, mark, payload.color) : { error: 'INVALID_ACTION', message: 'Choose a colour.' };
  if (match.gameType === 'word-hunt') return actionType === 'WORD' ? applyWordHuntWord(state, mark, payload.path) : { error: 'INVALID_ACTION', message: 'Trace a word.' };
  if (match.gameType === 'knockout') return actionType === 'PLAN' ? applyKnockoutPlan(state, mark, payload.plans) : { error: 'INVALID_ACTION', message: 'Plan every surviving seal move.' };
  if (match.gameType === 'crazy-8-ball') return actionType === 'SHOT' ? applyEightBallShot(state, mark, payload) : { error: 'INVALID_ACTION', message: 'Take a cue shot.' };
  if (match.gameType === 'gomoku') return actionType === 'MOVE' ? applyGomokuMove(state, mark, payload.row, payload.column) : { error: 'INVALID_ACTION', message: 'Choose a Gomoku point.' };
  if (match.gameType === 'reversi') return actionType === 'MOVE' ? applyReversiMove(state, mark, payload.row, payload.column) : { error: 'INVALID_ACTION', message: 'Choose a Reversi point.' };
  if (match.gameType === 'mancala') return actionType === 'PIT' ? applyMancalaMove(state, mark, payload.pit) : { error: 'INVALID_ACTION', message: 'Choose a Mancala pit.' };
  if (match.gameType === 'checkers') return actionType === 'MOVE' ? applyCheckersMove(state, mark, payload.from, payload.to) : { error: 'INVALID_ACTION', message: 'Choose a checker move.' };
  if (match.gameType === 'sea-battle') return actionType === 'SHOT' ? applySeaBattleShot(state, mark, payload.row, payload.column) : { error: 'INVALID_ACTION', message: 'Choose a sea square.' };
  if (match.gameType === 'crazy-eights') return ['PLAY', 'DRAW'].includes(actionType) ? applyCrazyEightsAction(state, mark, actionType, payload) : { error: 'INVALID_ACTION', message: 'Play a card or draw one.' };
  if (match.gameType === 'darts') return actionType === 'THROW' ? applyDartsThrow(state, mark, payload.x, payload.y) : { error: 'INVALID_ACTION', message: 'Aim a dart.' };
  if (match.gameType === 'archery') return actionType === 'SHOT' ? applyArcheryShot(state, mark, payload.x, payload.y) : { error: 'INVALID_ACTION', message: 'Aim an arrow.' };
  if (match.gameType === 'basketball') return actionType === 'SHOT' ? applyBasketballShot(state, mark, payload.x, payload.y) : { error: 'INVALID_ACTION', message: 'Aim at the hoop.' };
  if (match.gameType === 'cup-pong') return actionType === 'SHOT' ? applyCupPongShot(state, mark, payload.x, payload.y) : { error: 'INVALID_ACTION', message: 'Aim at the cup rack.' };
  if (match.gameType === 'chess') return actionType === 'MOVE' ? applyChessMove(state, mark, payload.from, payload.to, payload.promotion) : { error: 'INVALID_ACTION', message: 'Choose a legal chess move.' };
  return { error: 'INVALID_ACTION', message: 'This game is unavailable.' };
}

export const submitAction = async (req, res) => {
  const { actionId, expectedRevision, turnNumber, actionType, actionPayload, clientRulesetVersion } = req.body;
  if (typeof actionId !== 'string' || actionId.length < 8 || actionId.length > 100) {
    return sendResult(res, error('INVALID_ACTION', 'A valid action ID is required.'));
  }
  if (!Number.isInteger(expectedRevision) || !Number.isInteger(turnNumber)) {
    return sendResult(res, error('INVALID_ACTION', 'The game action is invalid.'));
  }

  const result = await updateDatabase((database) => {
    const existingAction = database.gameActions.find((item) => item.id === actionId);
    if (existingAction) {
      if (existingAction.matchId !== req.params.matchId || existingAction.actorId !== req.rootUserId) {
        return noDatabaseWrite(error('INVALID_ACTION', 'This action ID is already in use.', 409));
      }
      return noDatabaseWrite(existingAction.resultPayload);
    }

    const match = database.games.find((item) => item.id === req.params.matchId);
    if (!canAccessMatch(match, req.rootUserId)) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Match not found.', 404));
    if (advanceTimedWordHuntIfNeeded(database, match)) return actionResult(database, match, req.rootUserId);
    if (!MATCH_STATUSES.has(match.status) || match.status !== 'ACTIVE') return noDatabaseWrite(error('MATCH_COMPLETED', 'This match is no longer active.', 409));
    if (clientRulesetVersion !== undefined && clientRulesetVersion !== match.rulesetVersion) return noDatabaseWrite(error('VERSION_MISMATCH', 'Update the app before playing this match.', 409));
    if (expectedRevision !== match.revision) return noDatabaseWrite(error('STALE_REVISION', 'Your game view is out of date. Refreshing it now.', 409));
    if (turnNumber !== match.currentTurn || match.activePlayerId !== req.rootUserId) return noDatabaseWrite(error('NOT_YOUR_TURN', 'Wait for the other player to move.', 409));

    const mark = match.player1Id === req.rootUserId ? 1 : 2;
    const action = applyMatchAction(match, mark, actionType, actionPayload);
    if (action.error) return noDatabaseWrite(error(action.error, action.message));

    const now = new Date().toISOString();
    match.authoritativeState = action.state;
    match.currentTurn += 1;
    match.revision += 1;
    match.updatedAt = now;
    if (action.completed || action.draw) {
      match.status = action.draw ? 'DRAW' : 'COMPLETED';
      const winnerMark = action.winnerMark || (action.completed ? mark : null);
      match.winnerId = winnerMark ? (winnerMark === 1 ? match.player1Id : match.player2Id) : null;
      match.activePlayerId = null;
      match.completedAt = now;
    } else {
      const nextMark = action.nextPlayerMark || (match.player1Id === req.rootUserId ? 2 : 1);
      match.activePlayerId = nextMark === 1 ? match.player1Id : match.player2Id;
    }
    updateInviteMessage(database, match);
    const payload = actionResult(database, match, req.rootUserId);
    database.gameActions.push({
      id: actionId,
      matchId: match.id,
      actorId: req.rootUserId,
      actionNumber: match.currentTurn,
      expectedRevision,
      actionType,
      actionPayload: match.gameType === 'tic-tac-toe' ? { cell: actionPayload.cell } : actionPayload,
      resultingRevision: match.revision,
      resultPayload: payload,
      createdAt: now,
    });
    return payload;
  });
  return sendResult(res, result);
};

export const forfeitMatch = async (req, res) => {
  const result = await updateDatabase((database) => {
    const match = database.games.find((item) => item.id === req.params.matchId);
    if (!canAccessMatch(match, req.rootUserId)) return noDatabaseWrite(error('NOT_A_PARTICIPANT', 'Match not found.', 404));
    if (match.status !== 'ACTIVE') return noDatabaseWrite(error('MATCH_COMPLETED', 'This match is no longer active.', 409));
    const now = new Date().toISOString();
    match.status = 'FORFEITED';
    match.winnerId = match.player1Id === req.rootUserId ? match.player2Id : match.player1Id;
    match.activePlayerId = null;
    match.completedAt = now;
    match.updatedAt = now;
    match.revision += 1;
    updateInviteMessage(database, match);
    return actionResult(database, match, req.rootUserId);
  });
  return sendResult(res, result);
};
