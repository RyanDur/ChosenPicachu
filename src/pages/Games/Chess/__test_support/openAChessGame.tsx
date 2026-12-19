import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';

export const openAChessGame = (): void => {
  render(<TestApp at={`${Paths.games}?games-board=new`}/>);
};
