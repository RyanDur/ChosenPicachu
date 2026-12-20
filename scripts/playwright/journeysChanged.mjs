import {maybe} from '@ryandur/sand';
import {readdirSync, readFileSync} from 'node:fs';
import {posix} from 'node:path';

/** @typedef {Record<string, string>} Sources each file's path under the repository's root, and its text */

const support = 'e2e/__test_support/';
const index = `${support}index.ts`;

const named = /(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s+from\s+'(\.[^']*)'/g;
const anyOther = /(?:import|export)\s+(?:[^{};']*\sfrom\s+)?'(\.[^']*)'/g;

/** @param {string} words */
const namesIn = words => words.split(',')
  .map(name => name.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0])
  .filter(name => name !== '');

/**
 * @param {string} from
 * @param {string} to
 * @param {Sources} sources
 */
const fileAt = (from, to, sources) => {
  const path = posix.join(posix.dirname(from), to);
  return maybe([path, `${path}.ts`, `${path}/index.ts`].find(candidate => candidate in sources)).orElse(`${path}.ts`);
};

/** @param {Sources} sources */
const homes = sources => new Map([...maybe(sources[index]).orElse('').matchAll(named)]
  .flatMap(([, names, to]) => namesIn(names).map(name => /** @type {const} */ ([name, fileAt(index, to, sources)]))));

/**
 * The index is never itself what a journey uses: a name taken from it leads to the file that holds it. So a new page
 * object, which every journey's import passes by, picks only the journeys that use it.
 * @param {string} file
 * @param {Sources} sources
 * @param {Map<string, string>} home
 * @returns {string[]}
 */
const usedBy = (file, sources, home) => {
  const source = maybe(sources[file]).orElse('');
  return [
    ...[...source.matchAll(named)].flatMap(([, names, to]) => {
      const used = fileAt(file, to, sources);
      return used === index ? namesIn(names).map(name => maybe(home.get(name)).orElse(index)) : [used];
    }),
    ...[...source.matchAll(anyOther)].map(([, to]) => fileAt(file, to, sources))
  ];
};

/**
 * @param {string[]} reached
 * @param {Sources} sources
 * @param {Map<string, string>} home
 * @returns {string[]}
 */
const allUsedFrom = (reached, sources, home) => {
  const all = [...new Set([...reached, ...reached.flatMap(file => usedBy(file, sources, home))])];
  return all.length === reached.length ? reached : allUsedFrom(all, sources, home);
};

/**
 * The journeys a change touches: each that changed, and each that uses a file that did.
 * @param {string[]} changed
 * @param {Sources} sources
 * @returns {string[]}
 */
export const journeysChanged = (changed, sources) => {
  const home = homes(sources);
  return Object.keys(sources)
    .filter(file => file.endsWith('.e2e.ts'))
    .filter(journey => allUsedFrom([journey], sources, home).some(file => changed.includes(file)));
};

if (import.meta.main) {
  const files = ['e2e/', support].flatMap(folder => readdirSync(folder)
    .filter(file => /\.(ts|json)$/.test(file))
    .map(file => `${folder}${file}`));
  const sources = Object.fromEntries(files.map(file => [file, readFileSync(file, 'utf8')]));
  process.stdout.write(journeysChanged(process.argv.slice(2), sources).join('\n'));
}
