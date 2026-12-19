import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {TestApp} from '@__test_support/TestApp';
import {GamesPage} from '../../GamesPage';

const blockedPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  origin: '',
  location: {search: '', assign: () => undefined},
  get localStorage(): Storage {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  },
  get sessionStorage(): Storage {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  }
};

export const openWithStorageBlocked = (address = `${Paths.games}?games-board=new`): void => {
  render(<TestApp at={address} cameFrom={Paths.home}>
    <ThePage.Provider value={blockedPage}><GamesPage/></ThePage.Provider>
  </TestApp>);
};
