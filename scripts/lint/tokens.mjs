import {empty, not} from '@ryandur/sand';
import {readdirSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

import stylelint from 'stylelint';
import {breakpointsHeld} from './media.mjs';

const name = 'chosen/token-read';
const sources = /\.(css|ts|tsx|html|svg)$/;
const theSite = join(import.meta.dirname, '..', '..', 'src');

const messages = stylelint.utils.ruleMessages(name, {
  /** @param {string} token */
  unread: token => `"${token}" is defined, and nothing in src reads it, by var(), or spelled with its dashes in a script, and no lint rule holds the sheets to it; delete it`
});

/**
 * @param {string} folder
 * @returns {string[]}
 */
const filesIn = folder => readdirSync(folder, {withFileTypes: true}).flatMap(entry =>
  entry.isDirectory() ? filesIn(join(folder, entry.name)) : sources.test(entry.name) ? [join(folder, entry.name)] : []);

/**
 * @param {string} file
 * @returns {string[]}
 */
const readsIn = file => {
  const text = readFileSync(file, 'utf8');
  const byVar = [...text.matchAll(/var\(\s*(--[\w-]+)/g)].map(([, token]) => token);
  return /\.(css|html|svg)$/.test(file) ? byVar : [...byVar, ...text.match(/--[\w-]+/g) ?? []];
};

/** @type {import('stylelint').Rule} */
const rule = (primary, {readIn = [theSite], held = breakpointsHeld} = {}) => (root, result) => {
  if (primary !== true) return;
  const heldHere = resolve(root.source?.input.file ?? '') === resolve(held.sheet) ? held.names : [];
  const read = new Set([...readIn.flatMap(filesIn).flatMap(readsIn), ...heldHere]);
  root.walkDecls(/^--/, declaration => {
    if (not(read.has(declaration.prop))) {
      stylelint.utils.report({ruleName: name, result, node: declaration, message: messages.unread(declaration.prop)});
    }
  });
  root.walkAtRules('property', registration => {
    const token = registration.params.trim();
    if (not(read.has(token))) {
      stylelint.utils.report({ruleName: name, result, node: registration, message: messages.unread(token)});
    }
  });
};

rule.ruleName = name;
rule.messages = messages;

export const tokenRead = stylelint.createPlugin(name, rule);

const durationName = 'chosen/duration-token';
const timingSheet = join(theSite, 'styles', 'timing.css');

const durationMessages = stylelint.utils.ruleMessages(durationName, {
  /** @param {string} time */
  written: time => `${time} is a duration written out; name it once in src/styles/timing.css and read it by var(), `
    + 'so one change of pace is one line'
});

// a number with a unit of time, in any case and with any sign, such as 0.3s, -200MS or .15s
const aWrittenTime = /(?<![\w.])[+-]?(?:\d*\.)?\d+m?s\b/gi;
// a quoted string or a url(), whose words are not times
const wordsNotTimes = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|url\([^)]*\)/gi;
const resetSheet = join(theSite, 'styles', 'reset.css');

/**
 * @param {string} time
 * @returns {boolean}
 */
const isNoTime = time => parseFloat(time) === 0;

/**
 * @param {import('postcss').Node} node
 * @returns {boolean}
 */
const asksForLessMotion = node => {
  const {parent} = node;
  if (empty(parent) || parent.type === 'root') return false;
  return (parent.type === 'atrule' && /^\(\s*prefers-reduced-motion:\s*reduce\s*\)$/i.test(parent.params.trim()))
    || asksForLessMotion(parent);
};

/** @type {import('stylelint').Rule} */
const durationRule = (primary, {timing = timingSheet, reset = resetSheet} = {}) => (root, result) => {
  if (primary !== true) return;
  const sheet = resolve(root.source?.input.file ?? '');
  if (sheet === resolve(timing)) return;
  const isTheReset = sheet === resolve(reset);
  root.walkDecls(declaration => {
    if (isTheReset && asksForLessMotion(declaration)) return;
    [...declaration.value.replace(wordsNotTimes, '').matchAll(aWrittenTime)]
      .map(([time]) => time)
      .filter(time => not(isNoTime(time)))
      .forEach(time => stylelint.utils.report({
        ruleName: durationName, result, node: declaration, word: time, message: durationMessages.written(time)
      }));
  });
};

durationRule.ruleName = durationName;
durationRule.messages = durationMessages;

export const durationToken = stylelint.createPlugin(durationName, durationRule);
