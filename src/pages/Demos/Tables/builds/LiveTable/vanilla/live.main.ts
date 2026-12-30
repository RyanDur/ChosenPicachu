import {emptyEnvironment} from '@transport';
import {liveFill} from './liveFill';

liveFill.into(document, {...emptyEnvironment, ...window.__environment});
