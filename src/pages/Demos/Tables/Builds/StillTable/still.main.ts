import {unconfigured} from '@transport';
import {marketFill} from './fill';

marketFill.into(document, {...unconfigured, ...window.__environment});
