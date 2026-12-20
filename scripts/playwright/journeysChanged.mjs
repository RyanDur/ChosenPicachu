import {maybe} from '@ryandur/sand';
import {readdirSync, readFileSync} from 'node:fs';
import {posix} from 'node:path';

/** @typedef {Record<string, string>} Sources each file's path under the repository's root, and its text */

const support = 'e2e/__test_support/';

const index = `${support}index.ts`;

const forPeople = /(\.md$|^docs\/|^\.claude\/)/;

const config = 'playwright.config.cjs';

const required = /require\('\.\/([^']+)'\)/g;

/** @param {Sources} sources */
const loadedByTheConfig = sources => [...maybe(sources[config]).orElse('').matchAll(required)].map(([, file]) => file);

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
  const journeys = Object.keys(sources).filter(file => file.endsWith('.e2e.ts'));
  const used = new Map(journeys.map(journey => [journey, allUsedFrom([journey], sources, home)]));
  const reached = new Set([...used.values()].flat());
  const everyJourneyLoads = [index, ...loadedByTheConfig(sources)];
  const walksThemAll = changed.some(file =>
    everyJourneyLoads.includes(file) || !(forPeople.test(file) || file.startsWith('src/') || reached.has(file)));
  return walksThemAll
    ? journeys
    : journeys.filter(journey => maybe(used.get(journey)).orElse([]).some(file => changed.includes(file)));
};

if (import.meta.main) {
  const files = ['e2e/', support].flatMap(folder => readdirSync(folder)
    .filter(file => /\.(ts|json)$/.test(file))
    .map(file => `${folder}${file}`));
  const sources = Object.fromEntries([...files, config].map(file => [file, readFileSync(file, 'utf8')]));
  process.stdout.write(journeysChanged(process.argv.slice(2), sources).join('\n'));
}
