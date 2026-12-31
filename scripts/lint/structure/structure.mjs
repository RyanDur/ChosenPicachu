import {join} from 'node:path';
import {byFeature} from './byFeature.mjs';
import {componentName} from './componentName.mjs';
import {directoryEarned} from './directoryEarned.mjs';
import {fileNameCase} from './fileNameCase.mjs';
import {indexTopLevel} from './indexTopLevel.mjs';
import {noFileEnding} from './noFileEnding.mjs';
import {noPageInComponent} from './noPageInComponent.mjs';
import {noShellInDomain} from './noShellInDomain.mjs';
import {nounName} from './nounName.mjs';
import {oneExport} from './oneExport.mjs';
import {ownDirectoryOver} from './ownDirectory.mjs';
import {sitePaths} from './sitePaths.mjs';
import {throughIndex} from './throughIndex.mjs';

export const structure = {
  rules: {
    'one-export': oneExport,
    'through-index': throughIndex,
    'no-page-in-a-component': noPageInComponent,
    'no-file-ending': noFileEnding,
    'no-shell-in-a-domain': noShellInDomain,
    'index-top-level': indexTopLevel,
    'by-feature': byFeature,
    'directory-earned': directoryEarned,
    'own-directory': ownDirectoryOver(sitePaths.src, [join(sitePaths.root, 'backend')]),
    'component-name': componentName,
    'noun-name': nounName,
    'file-name-case': fileNameCase
  }
};
