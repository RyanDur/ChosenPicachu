import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {classDefinedNear} from './classDefined.mjs';
import {htmlClasses} from './htmlClasses.mjs';
import {nearbyClassesOver} from './nearbyClasses.mjs';
import {noListHeld} from './noListHeld.mjs';
import {ownClassFirstAmong} from './ownClassFirst.mjs';
import {recordNamedLookAmong} from './recordNamedLook.mjs';
import {sheetClassesOver} from './sheetClasses.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

/** @param {string} src */
export const classesOver = src => {
  const sheetClasses = sheetClassesOver(src);
  return {
    rules: {
      'class-defined': classDefinedNear(nearbyClassesOver(src, sheetClasses)),
      'own-class-first': ownClassFirstAmong(sheetClasses),
      'no-list-held': noListHeld,
      'record-named-look': recordNamedLookAmong(sheetClasses)
    },
    processors: {html: htmlClasses.processor}
  };
};

export const classes = classesOver(join(root, 'src'));
