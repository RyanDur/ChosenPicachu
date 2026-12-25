import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {afterAll, beforeAll, describe, expect, test} from 'vitest';

const hook = resolve('.claude/own-checkout.sh');
const site = 'git@github.com:someone/site.git';

describe('the hook that keeps a session to its own checkout', () => {
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'own-checkout-')));
  const git = (folder, ...words) => execFileSync('git', ['-C', folder, ...words], {stdio: 'pipe'});
  const clones = (folder, address) => {
    const checkout = join(home, folder);
    mkdirSync(join(checkout, 'src'), {recursive: true});
    git(checkout, 'init', '-q');
    git(checkout, 'remote', 'add', 'origin', address);
    return checkout;
  };
  const writes = file => {
    const {status, stderr} = spawnSync(hook, {
      input: JSON.stringify({tool_name: 'Write', tool_input: {file_path: `${home}/${file}`}}),
      env: {...process.env, CLAUDE_PROJECT_DIR: join(home, 'mine')},
      encoding: 'utf8'
    });
    return {isRefused: status === 2, said: stderr};
  };

  beforeAll(() => {
    clones('mine', site);
    clones('theirs', 'https://github.com/someone/site');
    clones('other-project', 'git@github.com:someone/other.git');
    clones('temporary/another-clone', site);
    clones('theirs-in-capitals', 'https://github.com/Someone/Site/');
    clones('no-remote', site);
    git(join(home, 'no-remote'), 'remote', 'remove', 'origin');
    symlinkSync(join(home, 'theirs', 'src'), join(home, 'mine', 'link'));
    writeFileSync(join(home, 'theirs', 'src', 'a.ts'), '');
    symlinkSync(join(home, 'theirs', 'src', 'a.ts'), join(home, 'mine', 'file-link.ts'));
    symlinkSync(join(home, 'theirs', 'src', 'gone', 'x.ts'), join(home, 'mine', 'dangling.ts'));
    symlinkSync(join(home, 'mine', 'loop-b'), join(home, 'mine', 'loop-a'));
    symlinkSync(join(home, 'mine', 'loop-a'), join(home, 'mine', 'loop-b'));
    mkdirSync(join(home, 'notes'));
    git(join(home, 'mine'), '-c', 'user.name=a', '-c', 'user.email=a@b.c', 'commit', '-q', '--allow-empty', '-m', 'one');
    git(join(home, 'mine'), 'worktree', 'add', '-q', join(home, 'my-worktree'));
  });

  afterAll(() => rmSync(home, {recursive: true}));

  test('should refuse another checkout of the project, and name both', () => {
    const {isRefused, said} = writes('theirs/src/a.ts');

    expect(isRefused).toBe(true);
    expect(said).toContain(`${join(home, 'theirs')}, another session's checkout`);
    expect(said).toContain(`your own, ${join(home, 'mine')}`);
  });

  test('should refuse a file in a folder still to be made there', () => {
    expect(writes('theirs/src/new/deep/a.ts').isRefused).toBe(true);
  });

  test('should refuse a way there that starts in its own', () => {
    expect(writes('mine/../theirs/src/a.ts').isRefused).toBe(true);
  });

  test('should refuse a way there through a folder still to be made', () => {
    expect(writes('mine/new/../../theirs/src/a.ts').isRefused).toBe(true);
  });

  test('should refuse a way there through a link in its own', () => {
    expect(writes('mine/link/a.ts').isRefused).toBe(true);
  });

  test('should refuse a file in its own that links to a file in theirs, and say it links there', () => {
    const {isRefused, said} = writes('mine/file-link.ts');

    expect(isRefused).toBe(true);
    expect(said).toContain(`${join(home, 'mine', 'file-link.ts')} links to ${join(home, 'theirs', 'src', 'a.ts')}`);
  });

  test('should refuse a link into a folder that is not there', () => {
    expect(writes('mine/dangling.ts').isRefused).toBe(true);
  });

  test('should refuse a link that loops', () => {
    expect(writes('mine/loop-a').isRefused).toBe(true);
  });

  test.runIf(existsSync(home.toUpperCase()))('should refuse another checkout written in other capitals on a disk that ignores them', () => {
    expect(spawnSync(hook, {
      input: JSON.stringify({tool_name: 'Write', tool_input: {file_path: `${home}/theirs/src/a.ts`.toUpperCase()}}),
      env: {...process.env, CLAUDE_PROJECT_DIR: join(home, 'mine')},
      encoding: 'utf8'
    }).status).toBe(2);
  });

  test.runIf(existsSync(home.toUpperCase()))('should let its own checkout through written in other capitals on a disk that ignores them', () => {
    expect(spawnSync(hook, {
      input: JSON.stringify({tool_name: 'Write', tool_input: {file_path: `${home}/mine/src/a.ts`.toUpperCase()}}),
      env: {...process.env, CLAUDE_PROJECT_DIR: join(home, 'mine')},
      encoding: 'utf8'
    }).status).toBe(0);
  });

  test('should let its own checkout through', () => {
    expect(writes('mine/src/a.ts').isRefused).toBe(false);
  });

  test('should let a worktree of its own through', () => {
    expect(writes('my-worktree/a.ts').isRefused).toBe(false);
  });

  test('should refuse a clone of the project in the temporary folder', () => {
    expect(writes('temporary/another-clone/src/a.ts').isRefused).toBe(true);
  });

  test('should refuse a file in another checkout’s git folder', () => {
    expect(writes('theirs/.git/hooks/pre-push').isRefused).toBe(true);
  });

  test('should refuse the project written in other capitals and with a closing slash', () => {
    expect(writes('theirs-in-capitals/src/a.ts').isRefused).toBe(true);
  });

  test('should let a checkout with no remote through', () => {
    expect(writes('no-remote/src/a.ts').isRefused).toBe(false);
  });

  test('should let another project through', () => {
    expect(writes('other-project/src/a.ts').isRefused).toBe(false);
  });

  test('should let a folder of notes through', () => {
    expect(writes('notes/a.md').isRefused).toBe(false);
  });
});
