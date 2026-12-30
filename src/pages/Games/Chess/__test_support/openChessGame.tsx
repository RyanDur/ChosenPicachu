import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {freshBrowser, Tab} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';

export const openChessGame = (page: Tab = freshBrowser().tab()): void => {
  render(<TestApp at={`${Paths.games}?games-board=new`} page={page}/>);
};
