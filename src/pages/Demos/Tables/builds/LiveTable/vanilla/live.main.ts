import {unconfigured} from '@transport';
import {liveFill} from './liveFill';

liveFill.into(document, {...unconfigured, ...window.__environment});
