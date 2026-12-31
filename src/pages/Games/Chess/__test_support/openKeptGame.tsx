import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {PageTime} from '@page/pageTime';
import {freshBrowser, Tab} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {KeptGame, keptGames} from '../keptGames';

export const openKeptGame = (game: KeptGame, time: PageTime, page: Tab = freshBrowser().tab()): void => {
  keptGames.writeTo(page, game);
  render(<TestApp at={`${Paths.games}?games-board=${game.id}`} page={page} time={time}/>);
};
