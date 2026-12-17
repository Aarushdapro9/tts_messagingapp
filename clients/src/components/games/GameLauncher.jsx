import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createGameMatch, fetchGameLeaderboard } from '../../apis/games';
import { createReport } from '../../apis/admin';
import { archiveCommunityCandidates, availableSinglePlayerGames, openSinglePlayerGameOnMobile, SinglePlayerGameScreen } from './SinglePlayerGames';
import { useGameFavorites } from './gameFavorites';

const multiplayerGames = [
  { id: 'tic-tac-toe', name: 'Tic-Tac-Toe', detail: 'Play now', icon: 'X O', available: true },
  { id: 'connect-four', name: 'Connect Four', detail: 'Drop four in a row', icon: '4', available: true },
  { id: 'dots-and-boxes', name: 'Dots and Boxes', detail: 'Claim the most boxes', icon: 'BOX', available: true },
  { id: 'mini-golf', name: 'Mini Golf', detail: 'Play the five classic levels', icon: 'GOLF', available: true },
  { id: 'knockout', name: 'Knockout', detail: 'Slide seals across the ice', icon: 'KO', available: true },
  { id: 'crazy-8-ball', name: 'Crazy 8 Ball', detail: 'Server-checked cue shots', icon: '8B', available: true },
  { id: 'word-hunt', name: 'Word Hunt', detail: 'Find connected words', icon: 'WORD', available: true },
  { id: 'filler', name: 'Filler', detail: 'Claim the colour board', icon: 'FILL', available: true },
  { id: 'sea-battle', name: 'Sea Battle', detail: 'Find the hidden fleet', icon: 'SEA', available: true },
  { id: 'checkers', name: 'Checkers', detail: 'Capture every piece', icon: 'CHK', available: true },
  { id: 'mancala', name: 'Mancala', detail: 'Sow stones and capture', icon: 'MNC', available: true },
  { id: 'gomoku', name: 'Gomoku', detail: 'Make five in a row', icon: 'GO5', available: true },
  { id: 'reversi', name: 'Reversi', detail: 'Flip the whole board', icon: 'REV', available: true },
  { id: 'darts', name: 'Darts 301', detail: 'Aim three darts a turn', icon: 'DART', available: true },
  { id: 'archery', name: 'Archery', detail: 'Account for the wind', icon: 'BOW', available: true },
  { id: 'crazy-eights', name: 'Crazy Eights', detail: 'Match the suit or play an 8', icon: '8', available: true },
  { id: 'chess', name: 'Chess', detail: 'Full legal-move validation', icon: '♜', available: true },
  { id: 'basketball', name: 'Basketball', detail: 'First to 21 points', icon: 'HOOP', available: true },
  { id: 'cup-pong', name: 'Cup Pong', detail: 'Clear the opponent cups', icon: 'CUP', available: true },
];

const miniGolfMaps = [
  { id: 'classic-2d-mini-golf', name: '2D Mini Golf', detail: 'Five original levels with moving obstacles' },
];

const educationGames = [
  { id: 'economics-quick-quiz', icon: 'QUIZ', name: 'Economics Quick Quiz', detail: 'Large answer tiles, instant marking and streaks', mode: 'arcade' },
  { id: 'economics-topic-practice', icon: 'TOPIC', name: 'Economics Topic Practice', detail: 'Choose a syllabus topic and strengthen it', mode: 'topic' },
  { id: 'economics-timed-paper', icon: '45', name: 'Economics Exam Sprint', detail: '30 Paper 1 questions in 45 minutes', mode: 'exam' },
  { id: 'economics-diagram-practice', icon: 'CHART', name: 'Economics Diagram Practice', detail: 'Use original paper pages for graphs, tables and diagrams', mode: 'random', diagrams: true },
];

export default function GameLauncher({ chatId, onMatchCreated }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [choosingMap, setChoosingMap] = useState(false);
  const [tab, setTab] = useState('multiplayer');
  const [singlePlayerGame, setSinglePlayerGame] = useState(null);
  const [archiveGames, setArchiveGames] = useState([]);
  const [archiveVisible, setArchiveVisible] = useState(false);
  const [loadingArchive, setLoadingArchive] = useState(false);
  const [gameSearch, setGameSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [mobileOnly, setMobileOnly] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const { favoriteIds, isFavorite, toggleFavorite } = useGameFavorites();

  useEffect(() => {
    if (!open || tab !== 'multiplayer' || leaderboard.length) return;
    fetchGameLeaderboard().then(setLeaderboard).catch(() => setLeaderboard([]));
  }, [open, tab, leaderboard.length]);

  const displayedSinglePlayerGames = useMemo(() => {
    const query = gameSearch.trim().toLowerCase();
    return [...availableSinglePlayerGames, ...(archiveVisible ? archiveGames : [])]
      .filter((game) => !query || game.name.toLowerCase().includes(query))
      .filter((game) => !favoritesOnly || favoriteIds.has(game.id))
      .filter((game) => !mobileOnly || game.mobile !== false)
      .sort((left, right) => Number(favoriteIds.has(right.id)) - Number(favoriteIds.has(left.id)) || left.name.localeCompare(right.name))
      .slice(0, query ? 80 : 48);
  }, [archiveGames, archiveVisible, favoriteIds, favoritesOnly, gameSearch, mobileOnly]);

  const toggleArchive = async () => {
    if (archiveVisible) {
      setArchiveVisible(false);
      return;
    }
    if (!archiveGames.length) {
      setLoadingArchive(true);
      try {
        const response = await fetch(`${process.env.PUBLIC_URL || ''}/single-player-games/index.json`);
        setArchiveGames(archiveCommunityCandidates(response.ok ? await response.json() : []));
      } catch {
        toast.error('Unable to load community-test games right now.');
      } finally {
        setLoadingArchive(false);
      }
    }
    setArchiveVisible(true);
  };

  const start = async (gameType, mapId) => {
    setCreating(true);
    try {
      const { match } = await createGameMatch(chatId, gameType, mapId);
      setOpen(false);
      setChoosingMap(false);
      // The creation response is an authoritative snapshot, so opening it does not
      // need a second immediate request while a serverless write settles.
      onMatchCreated(match);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to create this match.');
    } finally {
      setCreating(false);
    }
  };

  const reportSinglePlayerGame = async (game, report) => {
    const details = report.details ? ` Details: ${report.details}` : '';
    try {
      await createReport({
        targetType: 'game',
        targetId: game.source,
        reason: `Single-player game “${game.name}” (${game.source}): ${report.issue}.${details}`,
        priority: report.issue === 'Game does not load' || report.issue === 'Game is stuck or blank' ? 'high' : 'normal',
      });
      toast.success('Game report sent. We will review or replace it.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to send the game report.');
      throw error;
    }
  };
  const launchSinglePlayerGame = (game) => {
    setOpen(false);
    if (!openSinglePlayerGameOnMobile(game)) setSinglePlayerGame(game);
  };

  return <div className='relative'>
    <button type='button' onClick={() => setOpen((value) => !value)} className='game-launcher-button' aria-expanded={open}>Games</button>
    {open && <div className='game-catalog' role='dialog' aria-label='Choose a game'>
      <div className='game-catalog-header'><b>Games</b><button type='button' onClick={() => setOpen(false)} aria-label='Close games'>x</button></div>
      <div className='game-catalog-tabs' role='tablist' aria-label='Game type'>
        <button type='button' role='tab' aria-selected={tab === 'multiplayer'} className={tab === 'multiplayer' ? 'game-catalog-tab-active' : ''} onClick={() => setTab('multiplayer')}>Multiplayer</button>
        <button type='button' role='tab' aria-selected={tab === 'single-player'} className={tab === 'single-player' ? 'game-catalog-tab-active' : ''} onClick={() => setTab('single-player')}>Single player</button>
        <button type='button' role='tab' aria-selected={tab === 'education'} className={tab === 'education' ? 'game-catalog-tab-active' : ''} onClick={() => setTab('education')}>Educational</button>
      </div>
      {tab === 'multiplayer' && <>{leaderboard.length > 0 && <section className='game-leaderboard'><b>Top players</b><ol>{leaderboard.slice(0, 3).map((entry, index) => <li key={entry.id}><span>#{index + 1} {entry.name}</span><strong>{entry.wins} wins</strong></li>)}</ol></section>}{multiplayerGames.map((game) => game.id === 'mini-golf' ? <div key={game.id} className='game-catalog-mini-golf'>
        <button type='button' className='game-catalog-card' disabled={creating} onClick={() => setChoosingMap((value) => !value)}>
          <span className='game-catalog-icon'>{game.icon}</span><span><b>{game.name}</b><small>{game.detail}</small></span><em>{choosingMap ? 'Hide courses' : 'Choose course'}</em>
        </button>
        {choosingMap && <div className='mini-golf-map-options' aria-label='Choose a Mini Golf course'>
          {miniGolfMaps.map((map) => <button key={map.id} type='button' disabled={creating} onClick={() => start('mini-golf', map.id)}><b>{map.name}</b><small>5 levels - {map.detail}</small></button>)}
        </div>}
      </div> : <button key={game.id} type='button' className='game-catalog-card' disabled={!game.available || creating} onClick={() => start(game.id)}>
        <span className='game-catalog-icon'>{game.icon}</span><span><b>{game.name}</b><small>{game.detail}</small></span>{!game.available && <em>Coming soon</em>}
      </button>)}</>}
      {tab === 'single-player' && <div className='single-player-catalog' role='tabpanel'>
        <p className='single-player-catalog-intro'>Verified games run offline here. Community-test games are promising archive builds that still need device testing.</p>
        <input className='single-player-search' value={gameSearch} onChange={(event) => setGameSearch(event.target.value)} type='search' placeholder='Search games' aria-label='Search single-player games' />
        <button type='button' className={favoritesOnly ? 'single-player-favorites-toggle single-player-favorites-toggle-active' : 'single-player-favorites-toggle'} onClick={() => setFavoritesOnly((value) => !value)} aria-pressed={favoritesOnly}>{favoritesOnly ? 'Showing favourites' : `Favourites (${favoriteIds.size})`}</button>
        <button type='button' className={mobileOnly ? 'single-player-favorites-toggle single-player-favorites-toggle-active' : 'single-player-favorites-toggle'} onClick={() => setMobileOnly((value) => !value)} aria-pressed={mobileOnly}>{mobileOnly ? 'Showing mobile & tablet' : 'Mobile & tablet'}</button>
        <button type='button' className={archiveVisible ? 'single-player-favorites-toggle single-player-favorites-toggle-active' : 'single-player-favorites-toggle'} onClick={toggleArchive} disabled={loadingArchive} aria-pressed={archiveVisible}>{loadingArchive ? 'Loading candidates...' : archiveVisible ? 'Hide archive candidates' : 'Browse archive candidates'}</button>
        <div className='single-player-grid'>{displayedSinglePlayerGames.map((game) => <div key={game.id} className='single-player-card-wrap'>
          <button type='button' className={`single-player-card single-player-${game.palette}`} onClick={() => launchSinglePlayerGame(game)}><span>{game.icon}</span><b>{game.name}</b><small>{game.detail}</small><em className={game.testing ? 'single-player-testing' : 'single-player-verified'}>{game.testing ? 'Community test' : 'Verified'}</em></button>
          <button type='button' className={isFavorite(game.id) ? 'single-player-favorite single-player-favorite-active' : 'single-player-favorite'} onClick={() => toggleFavorite(game.id)} aria-label={`${isFavorite(game.id) ? 'Remove' : 'Add'} ${game.name} ${isFavorite(game.id) ? 'from' : 'to'} favourites`} aria-pressed={isFavorite(game.id)}>{isFavorite(game.id) ? '★' : '☆'}</button>
        </div>)}</div>
      </div>}
      {tab === 'education' && <div className='education-game-catalog' role='tabpanel'><p>Private revision activities open in the owner&apos;s Quest 9 workspace. Economics questions keep their matched mark-scheme keys and original paper pages for diagrams.</p>{educationGames.map((game) => <button key={game.id} type='button' className='education-game-card' onClick={() => { setOpen(false); navigate(`/quest-9?tab=economics&mode=${game.mode}${game.diagrams ? '&diagrams=1' : ''}`); }}><span className='game-catalog-icon'>{game.icon}</span><span><b>{game.name}</b><small>{game.detail}</small></span><em>Open →</em></button>)}<small className='education-game-note'>Topic practice groups imported questions automatically. Diagram, graph and table questions show their uncropped original PDF page before you answer.</small></div>}
    </div>}
    {singlePlayerGame && <SinglePlayerGameScreen game={singlePlayerGame} onClose={() => setSinglePlayerGame(null)} onReport={(report) => reportSinglePlayerGame(singlePlayerGame, report)} />}
  </div>;
}
