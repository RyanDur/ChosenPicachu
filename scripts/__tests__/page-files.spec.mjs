import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pageFiles} from '../lighthouse/page-files.mjs';

const sha = '0123456789abcdef0123456789abcdef01234567';

describe('a page file, made comparable across builds', () => {
  test('should name a script by its name alone, without the hash of its content', () => {
    expect(pageFiles.blanked('import "./tab-BVNnadoB.js"', ['tab-BVNnadoB.js'])).toBe('import "./tab.js"');
  });

  test('should take a hash that holds a dash or an underscore', () => {
    expect(pageFiles.blanked('src="hydrateTheSite-IYaw_oF2.js" href="tab-DLpt-p3d.js"',
      ['hydrateTheSite-IYaw_oF2.js', 'tab-DLpt-p3d.js'])).toBe('src="hydrateTheSite.js" href="tab.js"');
  });

  test('should name a style sheet by its name alone', () => {
    expect(pageFiles.blanked('<link href="/assets/style-Dg90at_o.css">', ['style-Dg90at_o.css']))
      .toBe('<link href="/assets/style.css">');
  });

  test('should leave a name that carries no hash as it is', () => {
    expect(pageFiles.blanked('import "./users-server.js"', ['users-server.js'])).toBe('import "./users-server.js"');
  });

  test('should blank the commit a sample links to', () => {
    expect(pageFiles.blanked(`https://github.com/o/r/blob/${sha}/src/a.ts`, [])).toBe('https://github.com/o/r/blob/COMMIT/src/a.ts');
  });

  test('should blank a sample link built without a commit, which points at main', () => {
    expect(pageFiles.blanked('https://github.com/o/r/blob/main/src/a.ts', [])).toBe('https://github.com/o/r/blob/COMMIT/src/a.ts');
  });

  test('should keep a link whose path is not a whole commit', () => {
    expect(pageFiles.blanked('https://github.com/o/r/blob/0123abc/src/a.ts', [])).toBe('https://github.com/o/r/blob/0123abc/src/a.ts');
  });
});

describe('the file a page fetched', () => {
  const client = mkdtempSync(join(tmpdir(), 'page-files-'));
  mkdirSync(join(client, 'demos', 'z index'), {recursive: true});
  mkdirSync(join(client, 'assets'));
  writeFileSync(join(client, 'demos', 'z index', 'index.html'), '');
  writeFileSync(join(client, 'assets', 'tab-BVNnadoB.js'), '');

  test('should be the page document when the address names a page', () => {
    expect(pageFiles.fileOf(client, 'http://localhost:4517/ChosenPicachu/demos/z%20index/'))
      .toBe(join(client, 'demos', 'z index', 'index.html'));
  });

  test('should be the asset itself when the address names an asset', () => {
    expect(pageFiles.fileOf(client, 'http://localhost:4517/ChosenPicachu/assets/tab-BVNnadoB.js'))
      .toBe(join(client, 'assets', 'tab-BVNnadoB.js'));
  });
});
