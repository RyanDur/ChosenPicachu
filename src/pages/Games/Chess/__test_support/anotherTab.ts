import {FreshBrowser} from '@__test_support/freshBrowser';
import {KeptGame, keptGames} from '../kept';

const changesTheGame = (browser: FreshBrowser, changed: (game: KeptGame) => KeptGame): void => {
  const page = browser.tab();
  keptGames.readFrom(page).map(({games}) => games.forEach(game => keptGames.writeTo(page, changed(game))));
};

export const anotherTab = {changesTheGame};
