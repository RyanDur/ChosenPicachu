import {readdirSync, readFileSync} from 'node:fs';
import {matchesGlob} from 'node:path';

const folder = '.claude/rules';
const frontmatter = /^---\n([\s\S]*?\n)---\n/;
const underPaths = /^paths:\n((?: *- .+\n)+)/m;
const pathsIn = text => [...(text.match(frontmatter)?.[1].match(underPaths)?.[1] ?? '')
  .matchAll(/^ *- (["']?)(.+)\1$/gm)].map(found => found[2]);

const all = () => readdirSync(folder, {recursive: true, encoding: 'utf8'})
  .filter(name => name.endsWith('.md'))
  .map(name => ({name, paths: pathsIn(readFileSync(`${folder}/${name}`, 'utf8'))}));

/** @param {readonly string[]} files */
const covering = files => all()
  .filter(({paths}) => paths.some(path => files.some(file => matchesGlob(file, path))))
  .map(({name}) => `${folder}/${name}`);

export const rulesByFile = {all, covering};
