import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {freshBrowser} from '@__test_support/freshBrowser';
import {blockedStorage} from '@__test_support/blockedStorage';
import {TestApp} from '@__test_support/TestApp';

export const openWithStorageBlocked = (address = `${Paths.games}?games-board=new`): void => {
  render(<TestApp at={address} cameFrom={Paths.home} page={blockedStorage.altogether(freshBrowser().tab())}/>);
};
