import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {freshBrowser} from '@__test_support/freshBrowser';
import {storageRefused} from '@__test_support/storageRefused';
import {TestApp} from '@__test_support/TestApp';

export const openWithStorageBlocked = (address = `${Paths.games}?games-board=new`): void => {
  render(<TestApp at={address} cameFrom={Paths.home} page={storageRefused.altogether(freshBrowser().tab())}/>);
};
