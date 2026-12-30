import {ws} from 'msw';
import {standInAddresses} from './standInAddresses';

export const feedLink = ws.link(`${standInAddresses.feed}/*`);
