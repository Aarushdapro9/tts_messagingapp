import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { archiveCommunityCandidates, availableSinglePlayerGames, openSinglePlayerGameOnMobile, SinglePlayerGameScreen } from '../components/games/SinglePlayerGames';
import './PublicGames.css';

const PUBLIC_GAME_PAGE_SIZE = 12;

export default function PublicGames() {
  const [activeGame, setActiveGame] = useState(null);
  const [archiveGames, setArchiveGames] = useState([]);
  const [archiveVisible, setArchiveVisible] = useState(false);
  const [loadingArchive, setLoadingArchive] = useState(false);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PUBLIC_GAME_PAGE_SIZE);
  const [mobileOnly, setMobileOnly] = useState(false);

  const filteredGames = useMemo(() => {
    const term = query.trim().toLowerCase();
    return [...availableSinglePlayerGames, ...(archiveVisible ? archiveGames : [])]
      .filter((game) => !term || `${game.name} ${game.detail}`.toLowerCase().includes(term))
      .filter((game) => !mobileOnly || game.mobile !== false);
  }, [archiveGames, archiveVisible, mobileOnly, query]);
  const visibleGames = filteredGames.slice(0, visibleCount);

  const updateQuery = (event) => {
    setQuery(event.target.value);
    setVisibleCount(PUBLIC_GAME_PAGE_SIZE);
  };
  const playGame = (game) => {
    if (!openSinglePlayerGameOnMobile(game)) setActiveGame(game);
  };
  const toggleArchive = async () => {
    if (archiveVisible) {
      setArchiveVisible(false);
      setVisibleCount(PUBLIC_GAME_PAGE_SIZE);
      return;
    }
    setLoadingArchive(true);
    try {
      const response = await fetch(`${process.env.PUBLIC_URL || ''}/single-player-games/index.json`);
      setArchiveGames(archiveCommunityCandidates(response.ok ? await response.json() : []));
      setArchiveVisible(true);
      setVisibleCount(PUBLIC_GAME_PAGE_SIZE);
    } finally {
      setLoadingArchive(false);
    }
  };

  return <main className='public-games-page'>
    <header className='public-games-header'>
      <Link to='/' className='public-games-brand'>MESSAGES</Link>
      <nav><Link to='/login'>Sign in to chat</Link><Link to='/register' className='public-games-join'>Create account</Link></nav>
    </header>
    <section className='public-games-hero'>
      <p>Play instantly</p>
      <h1>Single-player games</h1>
      <span>No account needed. Pick a game and start playing.</span>
    </section>
    <div className='public-games-tools'>
      <label><span className='sr-only'>Search games</span><input value={query} onChange={updateQuery} type='search' placeholder='Search the game library' /></label>
      <div className='public-games-filter'><button type='button' className={mobileOnly ? 'public-games-mobile-toggle public-games-mobile-toggle-active' : 'public-games-mobile-toggle'} onClick={() => { setMobileOnly((value) => !value); setVisibleCount(PUBLIC_GAME_PAGE_SIZE); }} aria-pressed={mobileOnly}>{mobileOnly ? 'Showing mobile & tablet' : 'Mobile & tablet'}</button><button type='button' className={archiveVisible ? 'public-games-mobile-toggle public-games-mobile-toggle-active' : 'public-games-mobile-toggle'} onClick={toggleArchive} disabled={loadingArchive} aria-pressed={archiveVisible}>{loadingArchive ? 'Loading...' : archiveVisible ? 'Hide test archive' : 'Browse test archive'}</button><Link to='/register'>Create an account to favourite games</Link><p>{filteredGames.length} games ready to play</p></div>
    </div>
    <section className='public-games-grid' aria-label='Single-player games'>
      {visibleGames.map((game, index) => <article key={game.id} className={`public-games-card single-player-${game.palette}`} style={{ '--game-rotation': `${(index % 5) - 2}deg` }}>
        <button type='button' className='public-games-play' onClick={() => playGame(game)}>
          <span className='public-games-card-art'><i>{game.icon}</i><u>{String(index + 1).padStart(2, '0')}</u></span><b>{game.name}</b><mark>{game.testing ? 'Community test' : game.mobile === false ? 'Desktop only' : 'Verified'}</mark><small>{game.detail}</small><em>Play now &rarr;</em>
        </button>
        <Link to='/register' className='public-games-favorite' aria-label={`Create an account to favourite ${game.name}`}>☆</Link>
      </article>)}
    </section>
    {visibleGames.length < filteredGames.length && <button type='button' className='public-games-more' onClick={() => setVisibleCount((count) => count + PUBLIC_GAME_PAGE_SIZE)}>Show {Math.min(PUBLIC_GAME_PAGE_SIZE, filteredGames.length - visibleGames.length)} more games</button>}
    {activeGame && <SinglePlayerGameScreen game={activeGame} onClose={() => setActiveGame(null)} />}
  </main>;
}
