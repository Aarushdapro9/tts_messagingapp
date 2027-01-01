import { availableSinglePlayerGames, openSinglePlayerGameOnMobile } from './SinglePlayerGames';

test('Cataclysm opens the isolated external port instead of an app-origin frame', () => {
  const game = availableSinglePlayerGames.find((item) => item.id === 'test-cataclysm-dda-web');
  const open = jest.spyOn(window, 'open').mockImplementation(() => null);
  expect(game.detail).toMatch(/External browser port/);
  expect(openSinglePlayerGameOnMobile(game)).toBe(true);
  expect(open).toHaveBeenCalledWith('https://rameshvarun.github.io/cdda-web/', '_blank', 'noopener,noreferrer');
  open.mockRestore();
});

test('unknown external URLs cannot use the Cataclysm launcher', () => {
  const open = jest.spyOn(window, 'open').mockImplementation(() => null);
  expect(openSinglePlayerGameOnMobile({ externalUrl: 'https://example.invalid/' })).toBe(false);
  expect(open).not.toHaveBeenCalled();
  open.mockRestore();
});
