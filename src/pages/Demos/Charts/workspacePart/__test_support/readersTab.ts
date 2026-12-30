import {freshBrowser, Tab} from '@__test_support/freshBrowser';
import type {Page} from '@page/pageWindow';

export const readersTab = (offered: Page['navigator'] = {}): Tab =>
  freshBrowser({origin: 'https://reader.example', navigator: offered}).tab();
