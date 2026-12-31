import {not} from '@ryandur/sand';
import {sitePaths} from './sitePaths.mjs';

/**
 * @param {string} description
 * @param {(file: string, report: (node: object, why: string) => void) => Record<string, Function>} check
 * @param {string[]} places the directories whose files it reads
 */
export const fileRule = (description, check, places = ['src/']) => ({
  meta: {type: 'problem', docs: {description}, schema: [], messages: {broken: '{{why}}'}},
  create: context => {
    const file = sitePaths.fromRoot(context.filename);
    if (not(places.some(place => file.startsWith(place))) || file.endsWith('.d.ts')) return {};
    return check(file, (node, why) => context.report({node, messageId: 'broken', data: {why}}));
  }
});
