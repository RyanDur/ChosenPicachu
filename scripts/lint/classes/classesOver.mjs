import {classDefinedNear} from './classDefinedNear.mjs';
import {htmlClasses} from './htmlClasses.mjs';
import {nearbyClassesOver} from './nearbyClassesOver.mjs';
import {noListHeld} from './noListHeld.mjs';
import {ownClassFirstAmong} from './ownClassFirstAmong.mjs';
import {recordNamedLookAmong} from './recordNamedLookAmong.mjs';
import {sheetClassesOver} from './sheetClassesOver.mjs';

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
