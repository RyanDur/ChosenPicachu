import {unconfigured} from '@transport';
import {fillFromTheMarket} from './fill';

fillFromTheMarket(document, {...unconfigured, ...window.__environment});
