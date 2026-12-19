import {globSync, readdirSync, readFileSync} from 'node:fs';
import {empty, not} from '@ryandur/sand';
import {describe, expect, test} from 'vitest';

const folder = '.claude/rules';
const rules = readdirSync(folder).map(name => ({name, text: readFileSync(`${folder}/${name}`, 'utf8')}));
const pathsIn = text => [...text.split('---')[1].matchAll(/^ {2}- "(.+)"$/gm)].map(([, path]) => path);
const skipped = path => ['node_modules', 'build'].includes(path.name ?? path);

describe('the rules for each kind of file', () => {
  test('should each name the files they cover, so none loads for every file', () => {
    expect(rules.filter(({text}) => empty(pathsIn(text))).map(({name}) => name)).toEqual([]);
  });

  test('should cover only paths that still hold a file', () => {
    const stale = rules.flatMap(({name, text}) => pathsIn(text)
      .filter(path => empty(globSync(path, {exclude: skipped})))
      .map(path => `${name} covers ${path}`));

    expect(stale).toEqual([]);
  });

  test('should each be listed in AGENTS.md', () => {
    const agents = readFileSync('AGENTS.md', 'utf8');

    expect(rules.filter(({name}) => not(agents.includes(`- \`${name}\`:`))).map(({name}) => name)).toEqual([]);
  });
});
