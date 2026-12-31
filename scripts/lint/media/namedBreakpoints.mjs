import {existsSync} from 'node:fs';

import {not} from '@ryandur/sand';
import stylelint from 'stylelint';
import {breakpointFindings} from './breakpointFindings.mjs';
import {breakpointsHeld} from './breakpointNames.mjs';
import {customMediaFindings} from './customMediaFindings.mjs';
import {namedBreakpointsMessages} from './namedBreakpointsMessages.mjs';
import {readSheets} from './readSheets.mjs';
import {spacingFindings} from './spacingFindings.mjs';
import {unitFindings} from './unitFindings.mjs';

const ruleName = 'chosen/named-breakpoints';

/** @type {(sheet: import('./readSheets.mjs').ReadSheet) => import('./readSheets.mjs').Finding[]} */
const findingsIn = sheet =>
  [unitFindings, breakpointFindings, customMediaFindings, spacingFindings].flatMap(({within}) => within(sheet));

/** @type {import('stylelint').Rule} */
const namedBreakpoints = (primary, {breakpointsFrom = breakpointsHeld.sheet, own = {}} = {}) => (root, result) => {
  if (primary !== true) return;
  const findings = not(existsSync(breakpointsFrom))
    ? [{node: root, message: namedBreakpointsMessages.noBreakpoints()}]
    : findingsIn(readSheets.read(root, {breakpointsFrom, own}));
  findings.forEach(({node, message}) => stylelint.utils.report({ruleName, result, node, message}));
};
namedBreakpoints.ruleName = ruleName;
namedBreakpoints.messages = namedBreakpointsMessages;

export const namedBreakpointsPlugin = stylelint.createPlugin(ruleName, namedBreakpoints);
