import {fieldsetOpensWithItsLegend} from './fieldsetOpensWithItsLegend.mjs';
import {noClassLookups} from './noClassLookups.mjs';
import {noDiv} from './noDiv.mjs';
import {noFooterInDialog} from './noFooterInDialog.mjs';
import {noLookupsInReact} from './noLookupsInReact.mjs';
import {opensThroughModalOpener} from './opensThroughModalOpener.mjs';
import {popoverClosesWithHistory} from './popoverClosesWithHistory.mjs';
import {stepOpensWithItsHeading} from './stepOpensWithItsHeading.mjs';

export const elements = {rules: {
  'no-class-lookups': noClassLookups,
  'no-lookups-in-react': noLookupsInReact,
  'no-div': noDiv,
  'step-opens-with-its-heading': stepOpensWithItsHeading,
  'fieldset-opens-with-its-legend': fieldsetOpensWithItsLegend,
  'no-footer-in-a-dialog': noFooterInDialog,
  'opens-through-modal-opener': opensThroughModalOpener,
  'popover-closes-with-history': popoverClosesWithHistory
}};
