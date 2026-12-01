import {unconfigured} from '@transport';
import {liveFill} from './fill';

liveFill.into(document, {...unconfigured, ...window.__environment});
