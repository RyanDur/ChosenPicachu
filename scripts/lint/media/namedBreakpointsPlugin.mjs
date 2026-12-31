import {existsSync} from 'node:fs';

import {not} from '@ryandur/sand';
import stylelint from 'stylelint';
import {breakpointFindings} from './breakpointFindings.mjs';
import {breakpointsHeld} from './breakpointsHeld.mjs';
import {customMediaFindings} from './customMediaFindings.mjs';
import {namedBreakpointsMessages} from './namedBreakpointsMessages.mjs';
import {sheetReadings} from './sheetReadings.mjs';
import {spacingFindings} from './spacingFindings.mjs';
import {unitFindings} from './unitFindings.mjs';

const ruleName = 'chosen/named-breakpoints';

/** @type {(sheet: import('./sheetReadings.mjs').ReadSheet) => import('./sheetReadings.mjs').Finding[]} */
const findingsIn = sheet =>
  [unitFindings, breakpointFindings, customMediaFindings, spacingFindings].flatMap(({within}) => within(sheet));

/** @type {import('stylelint').Rule} */
const namedBreakpoints = (primary, {breakpointsFrom = breakpointsHeld.sheet, own = {}} = {}) => (root, result) => {
  if (primary !== true) return;
  const findings = not(existsSync(breakpointsFrom))
    ? [{node: root, message: namedBreakpointsMessages.noSpacingSheet()}]
    : findingsIn(sheetReadings.of(root, {breakpointsFrom, own}));
  findings.forEach(({node, message}) => stylelint.utils.report({ruleName, result, node, message}));
};
namedBreakpoints.ruleName = ruleName;
namedBreakpoints.messages = namedBreakpointsMessages;

export const namedBreakpointsPlugin = stylelint.createPlugin(ruleName, namedBreakpoints);
