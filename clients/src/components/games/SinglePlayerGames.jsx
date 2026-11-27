import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export const singlePlayerGames = [
  { id: 'daily-2048', name: '2048', detail: 'Build the highest tile', source: 'cl2048.html', icon: '2048', palette: 'gold' },
  { id: 'daily-minesweeper', name: 'Minesweeper', detail: 'Clear the field without a mine', source: 'clminesweeperplus.html', icon: 'MINE', palette: 'mint' },
  { id: 'daily-block-blast', name: 'Block Blast Puzzle', detail: 'Place blocks and clear lines', source: 'clblockblast.html', icon: 'BLOCK', palette: 'violet' },
  { id: 'daily-archery', name: 'Archery World Tour', detail: 'Practice your aim solo', source: 'clarcheryworldtour.html', icon: 'BOW', palette: 'coral' },
  { id: 'daily-memory-match', name: 'Memory Match', detail: 'Find all eight pairs', source: 'daily-memory-match.html', icon: 'PAIR', palette: 'sky' },
  { id: 'daily-target-practice', name: 'Target Practice', detail: 'Ten shots at the bullseye', source: 'daily-target-practice.html', icon: 'AIM', palette: 'rose' },
  { id: '10-bullets', name: '10 Bullets', detail: 'Chain together every shot', source: '10-bullets.html', icon: '10X', palette: 'rose' },
  { id: '10-minutes-till-dawn', name: '10 Minutes Till Dawn', detail: 'Survive the night against endless enemies', source: 'cl10minutestildawn.html', icon: '10M', palette: 'violet' },
  { id: 'crazy-motorcycle', name: 'Crazy Motorcycle', detail: 'Race across tricky tracks', source: 'clcrazymotorcycle.html', icon: 'MOTO', palette: 'coral' },
  { id: 'geometry-vibes', name: 'Geometry Vibes', detail: 'Keep pace through neon obstacles', source: 'clgeometryvibes.html', icon: 'GEO', palette: 'sky' },
  { id: 'leap-and-avoid-2', name: 'Leap and Avoid 2', detail: 'Time every jump perfectly', source: 'clleapandavoid2.html', icon: 'LEAP', palette: 'mint' },
  { id: 'moto-x3m-2', name: 'Moto X3M 2', detail: 'Motorbike stunt challenges', source: 'clmotox3m2.html', icon: 'X3M', palette: 'rose' },
  { id: 'mr-racer', name: 'MR Racer', detail: 'Drive through high-speed traffic', source: 'clmrracer.html', icon: 'RACE', palette: 'coral' },
  { id: 'rooftop-run', name: 'Rooftop Run', detail: 'Parkour across city rooftops', source: 'clrooftoprun.html', icon: 'RUN', palette: 'sky' },
  { id: 'ragdoll-runner', name: 'Ragdoll Runner', detail: 'Race through chaotic courses', source: 'clragdollrunners.html', icon: 'RAG', palette: 'violet' },
  { id: 'gym-stack', name: 'Gym Stack', detail: 'Build your training stack', source: 'clgymstack.html', icon: 'GYM', palette: 'mint' },
  { id: 'ultimate-evolution', name: 'Ultimate Evolution', detail: 'Evolve your way forward', source: 'clevolution.html', icon: 'EVO', palette: 'lime' },
  { id: 'snake-like', name: 'Snake Like', detail: 'Grow, turn and stay alive', source: 'clsnakelike.html', icon: 'SNAKE', palette: 'lime' },
  { id: 'angry-birds', name: 'Angry Birds', detail: 'Launch birds and topple towers', source: 'clangrybirds.html', icon: 'BIRDS', palette: 'coral' },
  { id: 'friday-night-funkin', name: "Friday Night Funkin'", detail: 'Hit every beat', source: 'clfridaynightfunkin.html', icon: 'FNF', palette: 'violet' },
  { id: 'pokemon-emerald', name: 'Pokemon Emerald', detail: 'A Game Boy Advance adventure', source: 'clpokemonemerald.html', icon: 'GBA', palette: 'coral' },
  { id: 'wordle', name: 'Wordle', detail: 'Guess the hidden word', source: 'clwordle.html', icon: 'WORD', palette: 'lime' },
  { id: 'vex-7', name: 'Vex 7', detail: 'Precision platform challenge', source: 'clvex7.html', icon: 'V7', palette: 'violet' },
  { id: 'vex-4', name: 'Vex 4', detail: 'Classic Vex levels', source: 'clvex4.html', icon: 'V4', palette: 'gold' },
  { id: 'vex-3', name: 'Vex 3', detail: 'The original obstacle run', source: 'clvex3.html', icon: 'V3', palette: 'mint' },
  { id: 'townscaper', name: 'Townscaper', detail: 'Make a colourful town', source: 'cltownscraper.html', icon: 'TOWN', palette: 'sky' },
  { id: 'sort-the-court', name: 'Sort the Court!', detail: 'Rule your growing kingdom', source: 'clsortthecourt.html', icon: 'CROWN', palette: 'gold' },
  { id: 'temple-run-2', name: 'Temple Run 2', detail: 'Escape the temple', source: 'cltemplerun2.html', icon: 'RUN', palette: 'gold' },
  { id: 'super-onion-boy-2', name: 'Super Onion Boy 2', detail: 'Retro platform adventure', source: 'clsuperonionboy2.html', icon: 'ONION', palette: 'mint' },
  { id: 'spelunky', name: 'Spelunky', detail: 'Explore dangerous caves', source: 'clspelunky.html', icon: 'CAVE', palette: 'gold' },
  { id: 'sonic-falling-star', name: 'Sonic: Falling Star', detail: 'High-speed platforming', source: 'clsonicandfallingstar.html', icon: 'SONIC', palette: 'sky' },
  { id: 'mario-64-webgl', name: 'Mario 64', detail: 'A 3D platform classic', source: 'clmario64webgl.html', icon: '64', palette: 'coral' },
];

export const singlePlayerGameUrl = (source) => `${process.env.PUBLIC_URL || ''}/single-player-games/${source}`;

function isMobileDevice() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const userAgent = navigator.userAgent || '';
  return /Android|iPhone|iPad|iPod|webOS|Windows Phone/i.test(userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function openSinglePlayerGameOnMobile(game) {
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
      <iframe ref={frameRef} className='single-player-frame' src={gameUrl} title={game.name} sandbox='allow-forms allow-modals allow-pointer-lock allow-popups allow-scripts' allow='fullscreen; gamepad; autoplay; clipboard-read; clipboard-write' />
      <p className='single-player-help'>On an iPad or phone, use “Open separately” if the embedded game is slow or blank. If it still does not load, report it and choose another game.</p>
    </section>
  </div>;
}
