import {empty, not} from '@ryandur/sand';
import {readdirSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

import stylelint from 'stylelint';
import {breakpointsHeld} from './media/index.mjs';

const name = 'chosen/token-read';
const sources = /\.(css|ts|tsx|html|svg)$/;
const siteRoot = join(import.meta.dirname, '..', '..', 'src');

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
const rule = (primary, {readIn = [siteRoot], held = breakpointsHeld} = {}) => (root, result) => {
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
const timingSheet = join(siteRoot, 'styles', 'timing.css');

const durationMessages = stylelint.utils.ruleMessages(durationName, {
  /** @param {string} time */
  written: time => `${time} is a duration written out; name it once in src/styles/timing.css and read it by var(), `
    + 'so one change of pace is one line'
});

const writtenTime = /(?<![\w.-])[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?m?s\b/gi;
const wordsNotTimes = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|url\([^)]*\)/gi;
const resetSheet = join(siteRoot, 'styles', 'reset.css');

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

/**
 * @param {unknown} value
 * @returns {boolean}
 */
const isPath = value => typeof value === 'string';

/** @type {import('stylelint').Rule} */
const durationRule = (primary, secondary = {}) => (root, result) => {
  const valid = stylelint.utils.validateOptions(result, durationName, {actual: primary, possible: [true]}, {
    actual: secondary, possible: {timing: [isPath], reset: [isPath]}, optional: true
  });
  if (not(valid)) return;
  const {timing = timingSheet, reset = resetSheet} = secondary;
  const sheet = resolve(root.source?.input.file ?? '');
  if (sheet === resolve(timing)) return;
  const isResetSheet = sheet === resolve(reset);
  root.walkDecls(declaration => {
    if (isResetSheet && asksForLessMotion(declaration)) return;
    const valueStart = declaration.prop.length + (declaration.raws.between ?? ':').length;
    [...declaration.value.replace(wordsNotTimes, words => ' '.repeat(words.length)).matchAll(writtenTime)]
      .filter(([time]) => not(isNoTime(time)))
      .forEach(({0: time, index}) => stylelint.utils.report({
        ruleName: durationName, result, node: declaration, message: durationMessages.written(time),
        index: valueStart + index, endIndex: valueStart + index + time.length
      }));
  });
};

durationRule.ruleName = durationName;
durationRule.messages = durationMessages;

export const durationToken = stylelint.createPlugin(durationName, durationRule);
