import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pageFiles} from '../lighthouse/pageFiles.mjs';

const sha = '0123456789abcdef0123456789abcdef01234567';

describe('a page file, made comparable across builds', () => {
  test('should name a script by its name alone, without the hash of its content', () => {
    expect(pageFiles.blanked('import "./tab-BVNnadoB.js"', ['tab-BVNnadoB.js'])).toBe('import "./tab.js"');
  });

  test('should take a hash that holds a dash', () => {
    expect(pageFiles.blanked('href="tab-DLpt-p3d.js"', ['tab-DLpt-p3d.js'])).toBe('href="tab.js"');
  });

  test('should take a hash that holds an underscore', () => {
    expect(pageFiles.blanked('src="hydrateTheSite-IYaw_oF2.js"', ['hydrateTheSite-IYaw_oF2.js']))
      .toBe('src="hydrateTheSite.js"');
  });

  test('should name a style sheet by its name alone', () => {
    expect(pageFiles.blanked('<link href="/assets/style-Dg90at_o.css">', ['style-Dg90at_o.css']))
      .toBe('<link href="/assets/style.css">');
  });

  test('should leave a name that carries no hash as it is', () => {
    expect(pageFiles.blanked('import "./users-server.js"', ['users-server.js'])).toBe('import "./users-server.js"');
  });

  const site = 'https://github.com/RyanDur/ChosenPicachu/blob';

  test('should blank the commit a sample links to', () => {
    expect(pageFiles.blanked(`${site}/${sha}/src/a.ts`, [])).toBe(`${site}/COMMIT/src/a.ts`);
  });

  test('should keep a link to main, which a re-pin to a commit changes', () => {
    expect(pageFiles.blanked(`${site}/main/src/a.ts`, [])).toBe(`${site}/main/src/a.ts`);
  });

  test('should keep a link whose path is not a whole commit', () => {
    expect(pageFiles.blanked(`${site}/0123abc/src/a.ts`, [])).toBe(`${site}/0123abc/src/a.ts`);
  });

  test('should keep a commit pinned in another repository', () => {
    expect(pageFiles.blanked(`https://github.com/RyanDur/sand/blob/${sha}/src/maybe.ts`, []))
      .toBe(`https://github.com/RyanDur/sand/blob/${sha}/src/maybe.ts`);
  });
});

describe('the file a page fetched', () => {
  const client = mkdtempSync(join(tmpdir(), 'page-files-'));

  beforeAll(() => {
    mkdirSync(join(client, 'demos', 'z index'), {recursive: true});
    mkdirSync(join(client, 'assets'), {recursive: true});
    writeFileSync(join(client, 'demos', 'z index', 'index.html'), '');
    writeFileSync(join(client, 'assets', 'tab-BVNnadoB.js'), '');
  });

  afterAll(() => rmSync(client, {recursive: true, force: true}));

  test('should be the page document when the address names a page', () => {
    expect(pageFiles.servedFor(client, 'http://localhost:4517/ChosenPicachu/demos/z%20index/'))
      .toBe(join(client, 'demos', 'z index', 'index.html'));
  });

  test('should be the asset itself when the address names an asset', () => {
    expect(pageFiles.servedFor(client, 'http://localhost:4517/ChosenPicachu/assets/tab-BVNnadoB.js'))
      .toBe(join(client, 'assets', 'tab-BVNnadoB.js'));
  });
});

describe('a page loaded from two builds', () => {
  const builds = mkdtempSync(join(tmpdir(), 'page-builds-'));
  const site = 'http://localhost:4517/ChosenPicachu/';
  const loaded = ({build, files, asked = Object.keys(files), quiet = true}) => {
    const client = join(builds, build);
    mkdirSync(join(client, 'assets'), {recursive: true});
    Object.entries(files).forEach(([file, text]) => writeFileSync(join(client, 'assets', file), text));
    return {client, addresses: asked.map(file => `${site}assets/${file}`), quiet};
  };

  afterAll(() => rmSync(builds, {recursive: true, force: true}));

  test('should be the same when the builds differ only in content hashes and the commit', () => {
    const head = loaded({build: 'head-same', files: {'tab-AAAAAAAA.js': `import "./part-BBBBBBBB.js"; //RyanDur/ChosenPicachu/blob/${sha}/a`, 'part-BBBBBBBB.js': 'x'}});
    const base = loaded({build: 'base-same', files: {'tab-CCCCCCCC.js': `import "./part-DDDDDDDD.js"; //RyanDur/ChosenPicachu/blob/${'f'.repeat(40)}/a`, 'part-DDDDDDDD.js': 'x'}});
    expect(pageFiles.compared(head, base).same).toBe(true);
  });

  test('should count as changed when any file it asked for differs', () => {
    const head = loaded({build: 'head-grown', files: {'tab-AAAAAAAA.js': 'import "./part-BBBBBBBB.js"', 'part-BBBBBBBB.js': 'xy'}});
    const base = loaded({build: 'base-grown', files: {'tab-CCCCCCCC.js': 'import "./part-DDDDDDDD.js"', 'part-DDDDDDDD.js': 'x'}});
    expect(pageFiles.compared(head, base).same).toBe(false);
  });

  test('should count as changed when two files it asked for swap what they hold', () => {
    const head = loaded({build: 'head-swapped', files: {'cat-AAAAAAAA.svg': 'x', 'dog-BBBBBBBB.svg': 'y'}});
    const base = loaded({build: 'base-swapped', files: {'cat-CCCCCCCC.svg': 'y', 'dog-DDDDDDDD.svg': 'x'}});
    expect(pageFiles.compared(head, base).same).toBe(false);
  });

  test('should count as changed when the head’s load never went quiet', () => {
    const head = loaded({build: 'head-late', files: {'tab-AAAAAAAA.js': 'x'}, quiet: false});
    const base = loaded({build: 'base-quiet', files: {'tab-AAAAAAAA.js': 'x'}});
    expect(pageFiles.compared(head, base).same).toBe(false);
  });

  test('should count as changed when the base’s load never went quiet', () => {
    const head = loaded({build: 'head-quiet', files: {'tab-AAAAAAAA.js': 'x'}});
    const base = loaded({build: 'base-late', files: {'tab-AAAAAAAA.js': 'x'}, quiet: false});
    expect(pageFiles.compared(head, base).same).toBe(false);
  });

  test('should count as changed when the loads ask for different files, though what the builds hold is the same', () => {
    const files = {'tab-AAAAAAAA.js': 'x'};
    const head = loaded({build: 'head-asks', files, asked: ['tab-AAAAAAAA.js', 'gone-BBBBBBBB.js']});
    const base = loaded({build: 'base-asks', files});
    expect(pageFiles.compared(head, base).same).toBe(false);
  });

  test('should name the files each load asked for, without their hashes', () => {
    const head = loaded({build: 'head-named', files: {'tab-AAAAAAAA.js': 'x', 'part-BBBBBBBB.js': 'y'}});
    const base = loaded({build: 'base-named', files: {'tab-CCCCCCCC.js': 'x'}});
    expect(pageFiles.compared(head, base).files).toEqual({
      head: ['/ChosenPicachu/assets/part.js', '/ChosenPicachu/assets/tab.js'],
      base: ['/ChosenPicachu/assets/tab.js']
    });
  });
});
