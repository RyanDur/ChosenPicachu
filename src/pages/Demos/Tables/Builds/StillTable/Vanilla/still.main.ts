import {unconfigured} from '@transport';
import {framedFill} from './framedFill';

framedFill.into(document, window, {...unconfigured, ...window.__environment});
