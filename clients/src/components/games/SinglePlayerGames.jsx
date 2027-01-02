import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const CATACLYSM_WEB_URL = 'https://rameshvarun.github.io/cdda-web/';

export const singlePlayerGames = [
  { id: 'solo-2048', name: '2048', detail: 'Build the highest tile', source: 'solo-arcade.html?game=2048', icon: '2048', palette: 'gold' },
  { id: 'solo-minesweeper', name: 'Minesweeper', detail: 'Clear the minefield', source: 'solo-arcade.html?game=mines', icon: 'MINE', palette: 'mint' },
  { id: 'solo-snake', name: 'Snake', detail: 'Grow, turn and stay alive', source: 'solo-arcade.html?game=snake', icon: 'SNAKE', palette: 'lime' },
  { id: 'solo-brick-breaker', name: 'Brick Breaker', detail: 'Break every brick', source: 'solo-arcade.html?game=bricks', icon: 'BRICK', palette: 'coral' },
  { id: 'daily-memory-match', name: 'Memory Match', detail: 'Find all eight pairs', source: 'daily-memory-match.html', icon: 'PAIR', palette: 'sky' },
  { id: 'daily-target-practice', name: 'Target Practice', detail: 'Ten shots at the bullseye', source: 'daily-target-practice.html', icon: 'AIM', palette: 'rose' },
];

// These are promising archived builds that have not passed device-by-device testing.
// They remain opt-in so they cannot be confused with the self-contained games above.
export const communityTestGames = [
  { id: 'test-connect-four-c4', name: 'C4 Connect Four', detail: 'Play Connect Four against the computer or a friend', source: 'connect-four-c4/index.html', icon: 'C4', palette: 'gold', testing: true },
  { id: 'test-cataclysm-dda-web', name: 'Cataclysm: Dark Days Ahead', detail: 'External browser port ? version 0.F-3 ? opens in a new tab', source: CATACLYSM_WEB_URL, externalUrl: CATACLYSM_WEB_URL, icon: 'CDDA', palette: 'mint', testing: true, mobile: false },
  { id: 'test-hexgl', name: 'HexGL', detail: 'WebGL racing · silent community test', source: 'hexgl/index.html', icon: 'RACE', palette: 'sky', testing: true, mobile: false },
  { id: 'test-jhs-space-invaders', name: 'Space Invaders (JH5)', detail: 'Classic arcade defence · keyboard controls', source: 'space-invaders-jhs.html', icon: 'SPACE', palette: 'sky', testing: true, mobile: false },
  { id: 'test-blastar-ojaswy', name: 'Blastar', detail: 'Retro space arcade · keyboard controls', source: 'blastar/index.html', icon: 'SHIP', palette: 'coral', testing: true, mobile: false },
  { id: 'test-game-dna-block-push', name: 'Block Push Puzzle', detail: 'Push crates onto targets · Game DNA demo', source: 'game-dna-block-push.html', icon: 'PUSH', palette: 'violet', testing: true },
  { id: 'test-challenge-prims-maze', name: "Prim's Maze", detail: 'A maze from the One HTML Page Challenge', source: 'challenge-prims-maze.html', icon: 'MAZE', palette: 'mint', testing: true, mobile: false },
  { id: 'test-challenge-maze', name: 'Maze Challenge', detail: 'A single-page maze challenge', source: 'challenge-maze.html', icon: 'MAZE', palette: 'gold', testing: true, mobile: false },
  { id: 'test-challenge-sudoku', name: 'Sudoku Challenge', detail: 'A single-page number puzzle', source: 'challenge-sudoku.html', icon: '9×9', palette: 'violet', testing: true, mobile: false },
  { id: 'test-challenge-memory', name: 'Memory Challenge', detail: 'A single-page matching game', source: 'challenge-memory.html', icon: 'PAIR', palette: 'rose', testing: true, mobile: false },
  { id: 'test-challenge-snake', name: 'Snake Challenge', detail: 'A single-page snake game', source: 'challenge-snake.html', icon: 'SNAKE', palette: 'lime', testing: true, mobile: false },
  { id: 'test-10-bullets', name: '10 Bullets', detail: 'Chain together every shot', source: '10-bullets.html', icon: '10X', palette: 'rose', testing: true },
  { id: 'test-20-small-mazes', name: '20 Small Mazes', detail: 'Solve quick maze challenges', source: 'cl20smallmazes.html', icon: 'MAZE', palette: 'mint', testing: true },
  { id: 'test-3-dash', name: '3 Dash', detail: 'A fast reflex platform challenge', source: 'cl3dash.html', icon: 'DASH', palette: 'violet', testing: true },
  { id: 'test-asteroids', name: 'Asteroids', detail: 'Arcade space survival', source: 'clasteroidsALT.html', icon: 'AST', palette: 'sky', testing: true },
  { id: 'test-ballz', name: 'Ballz', detail: 'Aim and clear the board', source: 'clballz.html', icon: 'BALL', palette: 'coral', testing: true },
  { id: 'test-batter-up', name: 'Batter Up', detail: 'Hit the perfect swing', source: 'clbatterup.html', icon: 'BAT', palette: 'gold', testing: true },
  { id: 'test-bit-planes', name: 'Bit Planes', detail: 'An aerial arcade challenge', source: 'clbitplanes.html', icon: 'JET', palette: 'sky', testing: true },
  { id: 'test-block-blast', name: 'Block Blast Puzzle', detail: 'Place blocks and clear lines', source: 'clblockblast.html', icon: 'BLOCK', palette: 'violet', testing: true },
  { id: 'test-geometry-vibes', name: 'Geometry Vibes', detail: 'Keep pace through neon obstacles', source: 'clgeometryvibes.html', icon: 'GEO', palette: 'sky', testing: true },
  { id: 'test-leap-and-avoid', name: 'Leap and Avoid 2', detail: 'Time every jump perfectly', source: 'clleapandavoid2.html', icon: 'LEAP', palette: 'mint', testing: true },
  { id: 'test-moto-x3m', name: 'Moto X3M 2', detail: 'Motorbike stunt challenges', source: 'clmotox3m2.html', icon: 'X3M', palette: 'rose', testing: true },
  { id: 'test-mr-racer', name: 'MR Racer', detail: 'Drive through high-speed traffic', source: 'clmrracer.html', icon: 'RACE', palette: 'coral', testing: true },
  { id: 'test-rooftop-run', name: 'Rooftop Run', detail: 'Parkour across city rooftops', source: 'clrooftoprun.html', icon: 'RUN', palette: 'sky', testing: true },
  { id: 'test-snake-like', name: 'Snake Like', detail: 'A longer snake challenge', source: 'clsnakelike.html', icon: 'SNAKE', palette: 'lime', testing: true },
  { id: 'test-wordle', name: 'Wordle', detail: 'Guess the hidden word', source: 'clwordle.html', icon: 'WORD', palette: 'lime', testing: true },
  { id: 'test-vex-3', name: 'Vex 3', detail: 'Precision obstacle levels', source: 'clvex3.html', icon: 'V3', palette: 'mint', testing: true, mobile: false },
  { id: 'test-vex-4', name: 'Vex 4', detail: 'More precision platform levels', source: 'clvex4.html', icon: 'V4', palette: 'gold', testing: true, mobile: false },
  { id: 'test-vex-7', name: 'Vex 7', detail: 'Modern Vex challenge levels', source: 'clvex7.html', icon: 'V7', palette: 'violet', testing: true, mobile: false },
  { id: 'test-super-onion-boy', name: 'Super Onion Boy 2', detail: 'Retro platform adventure', source: 'clsuperonionboy2.html', icon: 'ONION', palette: 'mint', testing: true, mobile: false },
  { id: 'test-spelunky', name: 'Spelunky', detail: 'Explore dangerous caves', source: 'clspelunky.html', icon: 'CAVE', palette: 'gold', testing: true, mobile: false },
  { id: 'test-townscaper', name: 'Townscaper', detail: 'Create a colourful town', source: 'cltownscraper.html', icon: 'TOWN', palette: 'sky', testing: true },
  { id: 'test-sort-the-court', name: 'Sort the Court!', detail: 'Rule a growing kingdom', source: 'clsortthecourt.html', icon: 'CROWN', palette: 'gold', testing: true },
];

export const availableSinglePlayerGames = [...singlePlayerGames, ...communityTestGames];

const UNSAFE_ARCHIVE_GAME = /casino|slot|poker|blackjack|roulette|gambl|betting|aviamasters|hentai|porn|nsfw|gore|crack|epstein/i;

export function archiveCommunityCandidates(games) {
  if (!Array.isArray(games)) return [];
  const knownSources = new Set(availableSinglePlayerGames.map((game) => game.source));
  return games
    .filter((game) => game && typeof game.name === 'string' && typeof game.source === 'string')
    .filter((game) => game.source.endsWith('.html') && !knownSources.has(game.source))
    .filter((game) => !UNSAFE_ARCHIVE_GAME.test(`${game.name} ${game.source}`))
    .map((game) => ({ ...game, detail: 'Community-test browser game', testing: true }));
}

export const singlePlayerGameUrl = (source) => source === CATACLYSM_WEB_URL ? source : `${process.env.PUBLIC_URL || ''}/single-player-games/${source}`;

function isMobileDevice() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const userAgent = navigator.userAgent || '';
  return /Android|iPhone|iPad|iPod|webOS|Windows Phone/i.test(userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function openSinglePlayerGameOnMobile(game) {
  if (game.externalUrl === CATACLYSM_WEB_URL) {
    window.open(game.externalUrl, '_blank', 'noopener,noreferrer');
    return true;
  }
  if (!isMobileDevice()) return false;
  const opened = window.open(singlePlayerGameUrl(game.source), '_blank', 'noopener,noreferrer');
  if (!opened) window.location.assign(singlePlayerGameUrl(game.source));
  return true;
}

export function SinglePlayerGameScreen({ game, onClose, onReport }) {
  const frameRef = useRef(null);
  const gameUrl = singlePlayerGameUrl(game.source);
  const [reportOpen, setReportOpen] = useState(false);
  const [issue, setIssue] = useState('Game does not load');
  const [details, setDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSent, setReportSent] = useState(false);
  const [loadState, setLoadState] = useState('loading');
  useEffect(() => {
    setLoadState('loading');
    const timeout = window.setTimeout(() => setLoadState((state) => state === 'loading' ? 'slow' : state), 9000);
    return () => window.clearTimeout(timeout);
  }, [game.source]);
  const openFullscreen = () => frameRef.current?.requestFullscreen?.().catch(() => {});
  const submitReport = async (event) => {
    event.preventDefault();
    if (!onReport) return;
    setSubmittingReport(true);
    try {
      await onReport({ issue, details: details.trim() });
      setReportSent(true);
      setDetails('');
    } catch {
      // The signed-in launcher displays the request error as a toast.
    } finally {
      setSubmittingReport(false);
    }
  };

  return <div className='single-player-backdrop' role='dialog' aria-modal='true' aria-label={`Playing ${game.name}`}>
    <section className='single-player-screen'>
      <header className='single-player-screen-header'>
        <div><span>Single player</span><h2>{game.name}</h2><p>{game.detail}</p></div>
        <div className='single-player-screen-actions'><button type='button' onClick={openFullscreen}>Fullscreen</button><button type='button' onClick={onClose} aria-label='Close game'>×</button></div>
      </header>
      <div className='single-player-report-bar'>
        <span>Game not working?</span>
        <a href={gameUrl} target='_blank' rel='noopener noreferrer'>Open separately</a>
        {onReport ? <button type='button' onClick={() => { setReportOpen((open) => !open); setReportSent(false); }}>Report a problem</button> : <Link to='/register'>Create an account to report it</Link>}
        <button type='button' onClick={onClose}>Choose another game</button>
      </div>
      {reportOpen && onReport && <form className='single-player-report-form' onSubmit={submitReport}>
        <label>Problem<select value={issue} onChange={(event) => setIssue(event.target.value)}><option>Game does not load</option><option>Controls do not work</option><option>Game is stuck or blank</option><option>Wrong game or unsafe content</option><option>Other problem</option></select></label>
        <label>Extra details (optional)<input value={details} maxLength='500' onChange={(event) => setDetails(event.target.value)} placeholder='What happened?' /></label>
        <button type='submit' disabled={submittingReport}>{submittingReport ? 'Sending…' : 'Send report'}</button>{reportSent && <span className='single-player-report-sent'>Report sent. We will review this game.</span>}
      </form>}
      {loadState === 'slow' && <div className='single-player-load-warning'><b>This is taking longer than expected.</b><a href={gameUrl} target='_blank' rel='noopener noreferrer'>Open separately</a><button type='button' onClick={onClose}>Choose a different game</button></div>}
      <iframe ref={frameRef} onLoad={() => setLoadState('ready')} onError={() => setLoadState('slow')} className='single-player-frame' src={gameUrl} title={game.name} sandbox='allow-forms allow-modals allow-pointer-lock allow-popups allow-scripts' allow='fullscreen; gamepad; autoplay; clipboard-read; clipboard-write' />
      <p className='single-player-help'>On an iPad or phone, use “Open separately” if the embedded game is slow or blank. If it still does not load, report it and choose another game.</p>
    </section>
  </div>;
}
