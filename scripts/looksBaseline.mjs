import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {empty, maybe, not} from '@ryandur/sand';

const repository = resolve(import.meta.dirname, '..');
const ref = maybe(process.argv[2]).orElse('main');
const commit = execFileSync('git', ['-C', repository, 'rev-parse', '--short=12', ref], {encoding: 'utf8'}).trim();
const root = join(tmpdir(), 'chosen-picachu-looks', commit);
const frameworkModeOutput = 'build/client';
const libraryModeOutput = 'dist';
const builtAt = () => [frameworkModeOutput, libraryModeOutput].map(output => join(root, output)).find(output => existsSync(join(output, 'index.html')));

if (empty(builtAt())) {
  mkdirSync(root, {recursive: true});
  execFileSync('sh', ['-c', `git -C '${repository}' archive ${commit} | tar -x -C '${root}'`], {stdio: 'inherit'});
  if (not(existsSync(join(root, 'node_modules')))) symlinkSync(join(repository, 'node_modules'), join(root, 'node_modules'));
  if (existsSync(join(repository, '.env'))) copyFileSync(join(repository, '.env'), join(root, '.env'));
  execFileSync('npm', ['run', 'build'], {cwd: root, stdio: ['ignore', 'ignore', 'inherit']});
}

process.stdout.write(`${builtAt()}\n`);
