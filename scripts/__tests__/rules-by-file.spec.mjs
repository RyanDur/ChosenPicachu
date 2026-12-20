import {execFileSync} from 'node:child_process';
import {globSync, readFileSync} from 'node:fs';
import {empty, not} from '@ryandur/sand';
import {describe, expect, test} from 'vitest';
import {rulesByFile} from '../rulesByFile.mjs';

const rules = rulesByFile.all();
const skipped = path => ['node_modules', 'build'].includes(path.name ?? path);
const filesAt = path => globSync(path, {exclude: skipped});

describe('the rules for each kind of file', () => {
  test('should each name the files they cover, so none loads for every file', () => {
    expect(rules.filter(({paths}) => empty(paths)).map(({name}) => name)).toEqual([]);
  });

  test('should cover only paths that still hold a file', () => {
    const stale = rules.flatMap(({name, paths}) => paths
      .filter(path => empty(filesAt(path)))
      .map(path => `${name} covers ${path}`));

    expect(stale).toEqual([]);
  });

  test('should leave no code file without rules', () => {
    const covered = rules.flatMap(({paths}) => paths).flatMap(filesAt);
    const code = execFileSync('git', ['ls-files', '*.ts', '*.tsx', '*.mjs', '*.cjs', '*.css', '*.html'], {encoding: 'utf8'})
      .trim().split('\n');

    expect(code.filter(file => not(covered.includes(file)))).toEqual([]);
  });

  test('should each be listed in AGENTS.md', () => {
    const agents = readFileSync('AGENTS.md', 'utf8');

    expect(rules.filter(({name}) => not(agents.includes(`- \`${name}\`:`))).map(({name}) => name)).toEqual([]);
  });

  test('should be found for the files a session changed', () => {
    expect(rulesByFile.covering(['src/pages/Games/GamesRoom.css'])).toEqual(['.claude/rules/architecture.md', '.claude/rules/styles.md']);
  });

  test('should be none for a file no rule covers', () => {
    expect(rulesByFile.covering(['README.md'])).toEqual([]);
  });
});
