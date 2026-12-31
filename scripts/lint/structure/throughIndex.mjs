import {dirname, join} from 'node:path';
import {has, not} from '@ryandur/sand';
import {directImports} from './directImports.mjs';
import {fileRule} from './fileRule.mjs';
import {importReads} from './importReads.mjs';
import {sitePaths} from './sitePaths.mjs';

export const throughIndex = fileRule('code outside a directory imports from the directory, never from a file inside it, and wears no sheet of it', (file, report) => {
  const at = join(sitePaths.root, file);
  const direct = directImports.readBy(file);
  return importReads.each((node, specifier) => {
    const target = sitePaths.resolved(specifier, at);
    if (not(has(target.file)) || sitePaths.inside(dirname(target.file), at)) return;
    if (direct.has(sitePaths.fromRoot(target.file))) return;
    const directory = sitePaths.fromRoot(dirname(target.file));
    report(node, target.file.endsWith('.css')
      ? `${specifier} is in ${directory}, which doesn’t hold this file; a sheet several components wear sits in a directory above them all (.claude/rules/styles.md)`
      : `${specifier} is inside ${directory}; import it from the directory, through its index (.claude/rules/architecture.md)`);
  });
}, ['src/', 'backend/']);
