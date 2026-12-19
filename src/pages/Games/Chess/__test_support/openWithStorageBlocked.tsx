import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {refusingStorage} from '@__test_support/refusingStorage';
import {TestApp} from '@__test_support/TestApp';
import {GamesPage} from '../../GamesPage';

const blockedPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => true,
  origin: '',
  document: window.document,
  location: {search: '', assign: () => undefined},
  crypto: window.crypto,
  get localStorage(): Storage { return refusingStorage.refuse(); },
  get sessionStorage(): Storage { return refusingStorage.refuse(); }
};

export const openWithStorageBlocked = (address = `${Paths.games}?games-board=new`): void => {
  render(<TestApp at={address} cameFrom={Paths.home}>
    <ThePage.Provider value={blockedPage}><GamesPage/></ThePage.Provider>
  </TestApp>);
};
