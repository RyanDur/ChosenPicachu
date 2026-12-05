import {unconfigured} from '@transport';
import {framedFill} from './framedFill';

framedFill.into(document, {...unconfigured, ...window.__environment});
