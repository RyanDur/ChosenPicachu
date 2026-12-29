import {AllClosed, Closed, Opened} from './foldChange';
import {OpenFolds} from './openFoldsContext';

export const foldRules = {
  together: (open: OpenFolds, change: Opened | Closed): OpenFolds =>
    change.type === 'opened' ? [...open, change.bar] : open.filter(bar => bar !== change.bar),
  oneAtATime: (_open: OpenFolds, change: Opened | AllClosed): OpenFolds =>
    change.type === 'opened' ? [change.bar] : []
};
