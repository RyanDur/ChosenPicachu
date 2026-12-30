import {emptyEnvironment} from '@transport';
import {framedFill} from './framedFill';

framedFill.into(document, window, {...emptyEnvironment, ...window.__environment});
