import {readdirSync, readFileSync} from 'node:fs';
import {matchesGlob} from 'node:path';

const folder = '.claude/rules';
const pathsIn = text => [...text.split('---')[1].matchAll(/^ {2}- "(.+)"$/gm)].map(found => found[1]);

const all = () => readdirSync(folder).map(name => ({name, paths: pathsIn(readFileSync(`${folder}/${name}`, 'utf8'))}));

/** @param {readonly string[]} files */
const covering = files => all()
  .filter(({paths}) => paths.some(path => files.some(file => matchesGlob(file, path))))
  .map(({name}) => `${folder}/${name}`);

export const rulesByFile = {all, covering};

if (import.meta.main) {
  process.stdout.write(rulesByFile.covering(process.argv.slice(2)).join('\n'));
}
