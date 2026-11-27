import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export const singlePlayerGames = [
  { id: 'solo-2048', name: '2048', detail: 'Build the highest tile', source: 'solo-arcade.html?game=2048', icon: '2048', palette: 'gold' },
  { id: 'solo-minesweeper', name: 'Minesweeper', detail: 'Clear the minefield', source: 'solo-arcade.html?game=mines', icon: 'MINE', palette: 'mint' },
  { id: 'solo-snake', name: 'Snake', detail: 'Grow, turn and stay alive', source: 'solo-arcade.html?game=snake', icon: 'SNAKE', palette: 'lime' },
  { id: 'solo-brick-breaker', name: 'Brick Breaker', detail: 'Break every brick', source: 'solo-arcade.html?game=bricks', icon: 'BRICK', palette: 'coral' },
  { id: 'daily-memory-match', name: 'Memory Match', detail: 'Find all eight pairs', source: 'daily-memory-match.html', icon: 'PAIR', palette: 'sky' },
  { id: 'daily-target-practice', name: 'Target Practice', detail: 'Ten shots at the bullseye', source: 'daily-target-practice.html', icon: 'AIM', palette: 'rose' },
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
