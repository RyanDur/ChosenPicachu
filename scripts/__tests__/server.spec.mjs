import {spawn} from 'node:child_process';
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {connect} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const stageUp = (env = {}) => new Promise((resolve, reject) => {
  const stage = spawn(process.execPath, ['scripts/lighthouse/server.mjs'], {env: {...process.env, STAGE_PORT: '0', ...env}});
  const life = {complaints: [], gone: undefined};
  stage.stderr.on('data', chunk => life.complaints.push(String(chunk)));
  stage.stdout.on('data', chunk => {
    const ready = /stub ready on (\d+)/.exec(String(chunk));
    if (ready) resolve({stage, port: Number(ready[1]), life});
  });
  stage.on('exit', code => {
    life.gone = `the stage exited with ${code}`;
    reject(new Error(`${life.gone} before it was ready`));
  });
});

const until = (life, awaited, check) => new Promise((resolve, reject) => {
  const started = Date.now();
  const look = () => {
    const gone = life.gone ?? '';
    if (gone !== '') return reject(new Error(gone));
    if (check() === true) return resolve();
    if (Date.now() - started > 2000) return reject(new Error(`gave up waiting for ${awaited}`));
    setTimeout(look, 20);
  };
  look();
});

const socketClient = port => new Promise(resolve => {
  const socket = connect(port);
  let heard = '';
  socket.on('data', chunk => {
    heard += chunk;
  });
  socket.on('connect', () => resolve({
    write: bytes => socket.write(bytes),
    heard: () => heard,
    hangUp: () => socket.destroy()
  }));
});

const answerTo = (port, request) => new Promise(resolve => {
  const socket = connect(port);
  let heard = '';
  socket.on('data', chunk => {
    heard += chunk;
  });
  socket.on('close', () => resolve(heard));
  socket.on('error', () => resolve(heard));
  socket.on('connect', () => socket.write(request));
});

const postedToFeedback = body =>
  `POST /feedback-graphql HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: ${Buffer.byteLength(body)}\r\nConnection: close\r\n\r\n${body}`;

const asked = (query, variables) => postedToFeedback(JSON.stringify({query, variables}));

const handshake = 'GET /ws-feed HTTP/1.1\r\nHost: localhost\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n';

const maskedText = text => {
  const key = [1, 2, 3, 4];
  const payload = Buffer.from(text);
  return Buffer.from([0x81, 0x80 | payload.length, ...key, ...payload.map((byte, at) => byte ^ key[at % 4])]);
};

const unreadableFrame = Buffer.from([0x8f, 0x00]);

const siteWithUsersPage = (site = mkdtempSync(join(tmpdir(), 'stage-site-'))) => {
  mkdirSync(join(site, 'users'));
  writeFileSync(join(site, 'users', 'index.html'), '<title>users</title>');
  writeFileSync(join(site, 'index.html'), '<title>root</title>');
  writeFileSync(join(site, '404.html'), '<title>no page here</title>');
  return site;
};

const get = path => `GET ${path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`;

describe('the stub stage answers a page address as GitHub Pages does', () => {
  test('should send a page asked for without its slash to the address with it, keeping the query', async () => {
    const {stage, port} = await stageUp({STAGE_SITE: siteWithUsersPage()});

    const answer = await answerTo(port, get('/ChosenPicachu/users?page=2'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 301/);
    expect(answer).toMatch(/\r\nlocation: \/ChosenPicachu\/users\/\?page=2\r\n/i);
  });

  test('should serve the page asked for with its slash', async () => {
    const {stage, port} = await stageUp({STAGE_SITE: siteWithUsersPage()});

    const answer = await answerTo(port, get('/ChosenPicachu/users/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    expect(answer).toContain('<title>users</title>');
  });

  test('should serve the home page of a site whose folder has a dot in its name', async () => {
    const {stage, port} = await stageUp({STAGE_SITE: siteWithUsersPage(mkdtempSync(join(tmpdir(), 'stage-site.v')))});

    const answer = await answerTo(port, get('/ChosenPicachu/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    expect(answer).toContain('<title>root</title>');
  });

  test('should answer an address with no page of its own with 404.html', async () => {
    const {stage, port} = await stageUp({STAGE_SITE: siteWithUsersPage()});

    const answer = await answerTo(port, get('/ChosenPicachu/nowhere/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 404/);
    expect(answer).toContain('<title>no page here</title>');
  });

  test('should keep a path that climbs out of the site from reaching any file beside it', async () => {
    const beside = mkdtempSync(join(tmpdir(), 'stage-beside-'));
    const site = join(beside, 'site');
    mkdirSync(site);
    writeFileSync(join(site, '404.html'), '<title>no page here</title>');
    writeFileSync(join(beside, 'secret.txt'), 'a token beside the site');
    const {stage, port} = await stageUp({STAGE_SITE: site});

    const answer = await answerTo(port, get('/ChosenPicachu/../secret.txt'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 404/);
    expect(answer).not.toContain('a token beside the site');
  });
});

describe('the stub stage', () => {
  test('should still answer candles after a request for an absolute address', async () => {
    const {stage, port} = await stageUp();

    await answerTo(port, 'GET http://a:99999/ HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
    const answer = await answerTo(port, get('/trade-history/products/BTC-USD/candles?granularity=60'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
  });

  test('should still answer candles after a request for them at a host-relative address with a bad port', async () => {
    const {stage, port} = await stageUp();

    await answerTo(port, 'GET //a:99999/candles?granularity=60 HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
    const answer = await answerTo(port, get('/trade-history/products/BTC-USD/candles?granularity=60'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
  });

  test('should answer a picture of the V&A it recorded, so a page on it asks the museum for none', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/vam-image/2/full/!2000,2000/0/default.jpg'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200[^]*content-type: image\/jpeg/i);
  });

  test('should answer a picture of Harvard’s, so a page on it asks the museum for none', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/harvard-image/urn-3:HUAM:75720_dynmc'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200[^]*content-type: image\/jpeg/i);
  });

  test('should answer a picture of Cleveland’s, so a page on it asks the museum for none', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/cleveland-image/1915.534/1915.534_web.jpg'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200[^]*content-type: image\/jpeg/i);
  });

  test('should send its answer gzipped to a browser that takes gzip', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, 'GET /ChosenPicachu/env.js HTTP/1.1\r\nHost: localhost\r\nAccept-Encoding: gzip\r\nConnection: close\r\n\r\n');
    stage.kill();

    expect(answer).toMatch(/\r\ncontent-encoding: gzip\r\n/i);
    expect(answer).not.toContain('window.__environment');
  });

  test('should keep running after a feed client sends a frame it cannot read', async () => {
    const {stage, port, life} = await stageUp();
    try {
      const client = await socketClient(port);
      client.write(handshake);
      await until(life, 'the handshake to be accepted', () => client.heard().includes('101 Switching Protocols'));
      client.write(maskedText('subscribe'));
      client.write(unreadableFrame);
      await until(life, 'the stage to complain about the frame', () => life.complaints.join('').includes('a feed client sent what the stage cannot read'));
      client.hangUp();

      const answer = await answerTo(port, 'GET /ChosenPicachu/env.js HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');

      expect(answer).toMatch(/^HTTP\/1\.1 200/);
      expect(answer).toContain(`ws://localhost:${port}/ws-feed`);
    } finally {
      stage.kill();
    }
  });

  test('should refuse a feedback note, which it has no answer to, and keep running', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, asked('mutation($body: String!) { addDiscussionComment(input: {body: $body}) { comment { url } } }', {body: 'The menu is hard to find'}));
    const next = await answerTo(port, get('/ChosenPicachu/env.js'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 501/);
    expect(next).toMatch(/^HTTP\/1\.1 200/);
  });

  test('should refuse feedback it cannot read, and keep running', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, postedToFeedback('{"query":'));
    const next = await answerTo(port, get('/ChosenPicachu/env.js'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 501/);
    expect(next).toMatch(/^HTTP\/1\.1 200/);
  });

  test('should keep running after a browser leaves before its feedback has all come', async () => {
    const {stage, port, life} = await stageUp();
    try {
      const browser = await socketClient(port);
      browser.write('POST /feedback-graphql HTTP/1.1\r\nHost: localhost\r\nContent-Length: 99\r\n\r\n{"query":');
      browser.hangUp();
      await until(life, 'the stage to complain about the feedback', () => life.complaints.join('').includes('the stage could not answer /feedback-graphql'));

      const next = await answerTo(port, get('/ChosenPicachu/env.js'));

      expect(next).toMatch(/^HTTP\/1\.1 200/);
    } finally {
      stage.kill();
    }
  });

  test('should answer that a picture it never recorded is not found', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/vam-image/999/full/!800,/0/default.jpg'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 404/);
  });

  test('should refuse a feedback search that is not text', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, asked('query($search: String!) { search(query: $search) { nodes { id } } }', {search: 42}));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 501/);
  });
});

const searchFor = key => asked('query($search: String!) { search(query: $search) { nodes { id } } }', {search: `repo:RyanDur/ChosenPicachu in:title "(${key})"`});

const bodyOf = answer => JSON.parse(answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1));

describe('the stub stage answers the gallery’s museums from recordings', () => {
  test('should answer the gallery’s first look at Harvard with its recorded wall', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/harvard?q=imagepermissionlevel%3A0+AND+_exists_%3Aprimaryimageurl&page=1&size=8&fields=id%2Ctitle%2Cpeople%2Cprimaryimageurl&apikey=recorded'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    expect(answer).toMatch(/\r\ncontent-type: application\/json/i);
  });

  test('should answer the gallery’s first look at Cleveland with its recorded wall', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/cleveland/?skip=0&limit=8&has_image=1&fields=id%2Ctitle%2Ccreators%2Ctombstone%2Cimages'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    expect(answer).toMatch(/\r\ncontent-type: application\/json/i);
  });
});

const rowsOf = answer => JSON.parse(answer.slice(answer.indexOf('[['), answer.lastIndexOf(']]') + 2));

describe('the stub stage answers the charts’ candle history from recordings', () => {
  test('should answer an hour of candles from its recording, though it asks with a start and end', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port,
      get('/trade-history/products/BTC-USD/candles?granularity=60&start=2026-11-20T07%3A00%3A00.000Z&end=2026-11-20T08%3A00%3A00.000Z'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    const [first, second] = rowsOf(answer);
    expect(first[0] - second[0]).toBe(60);
  });

  test('should answer a day of candles with hour candles', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port,
      get('/trade-history/products/BTC-USD/candles?granularity=3600&start=2026-11-19T08%3A00%3A00.000Z&end=2026-11-20T08%3A00%3A00.000Z'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    const [first, second] = rowsOf(answer);
    expect(first[0] - second[0]).toBe(3600);
  });

  test('should answer a week of candles with six-hour candles, not the hour’s minutes', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port,
      get('/trade-history/products/BTC-USD/candles?granularity=21600&start=2026-11-13T08%3A00%3A00.000Z&end=2026-11-20T08%3A00%3A00.000Z'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    const [first, second] = rowsOf(answer);
    expect(first[0] - second[0]).toBe(21600);
  });

  test('should refuse candles of a length it has no recording for', async () => {
    const {stage, port} = await stageUp({STAGE_SITE: siteWithUsersPage()});

    const answer = await answerTo(port,
      get('/trade-history/products/BTC-USD/candles?granularity=900&start=2026-11-20T07%3A00%3A00.000Z&end=2026-11-20T08%3A00%3A00.000Z'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 404/);
  });
});

describe('the stub stage answers Feedback’s questions in place of GitHub', () => {
  test('should name its own endpoint in env.js', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, get('/ChosenPicachu/env.js'));
    stage.kill();

    expect(answer).toContain('"feedbackEndpoint":"/feedback-graphql"');
  });

  test('should find the thread of a page that has one', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, searchFor('/demos/accordions/'));
    stage.kill();

    expect(bodyOf(answer).data.search.nodes).toEqual([
      {id: 'D_4', url: 'https://github.com/RyanDur/ChosenPicachu/discussions/4', title: 'Feedback: Demos Accordions (/demos/accordions/)'}
    ]);
  });

  test('should find no thread for a page that has none', async () => {
    const {stage, port} = await stageUp();

    const answer = await answerTo(port, searchFor('/record/'));
    stage.kill();

    expect(bodyOf(answer).data.search.nodes).toEqual([]);
  });
});

const usersPageBuild = () => {
  const build = mkdtempSync(join(tmpdir(), 'stage-build-'));
  const client = join(build, 'client');
  mkdirSync(join(client, '.vite'), {recursive: true});
  mkdirSync(join(build, 'server'));
  writeFileSync(join(client, '.vite', 'manifest.json'), JSON.stringify({
    'src/entry.client.tsx': {file: 'assets/client.js'},
    'src/entry.fallback.tsx': {file: 'assets/fallback.js'},
    'style.css': {file: 'assets/style.css'}
  }));
  writeFileSync(join(client, 'env.js'), 'window.__environment = {"tradeProduct": "the build’s own"};');
  writeFileSync(join(build, 'server', 'entry.server.js'), `export const prerender = {
  pages: ['/users/', '/broken/', '/scriptless/'],
  page: async path => {
    if (path === '/broken/') throw new Error('the users page would not draw');
    if (path === '/scriptless/') return {html: '<html><head></head><body><script src="late.js"></script></body></html>', rooms: []};
    return {html: '<html><head><script src="/ChosenPicachu/env.js"></script></head><body>drawn users</body></html>', rooms: []};
  },
  fallback: async () => '<html><head><script src="/ChosenPicachu/env.js"></script></head><body>drawn fallback</body></html>'
};
`);
  return client;
};

describe('the stub stage rendering on request', () => {
  test('should draw a page when it is asked for', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/users/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 200/);
    expect(answer).toMatch(/drawn users<script type="module" src="\/ChosenPicachu\/assets\/client\.js">/);
  });

  test('should load the style sheet before the first script, so no script runs on a page without its styles', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/users/'));
    stage.kill();

    expect(answer).toMatch(
      /<head><link rel="modulepreload" href="\/ChosenPicachu\/assets\/client\.js"\/><link rel="stylesheet" href="\/ChosenPicachu\/assets\/style\.css"\/><script src="\/ChosenPicachu\/env\.js">/);
  });

  test('should refuse to draw a page whose head has no script for the style sheet to come before', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/scriptless/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 500/);
    expect(answer).toContain('no script in its head');
  });

  test('should answer an address the build does not know with the drawn fallback', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/nowhere/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 404/);
    expect(answer).toMatch(/drawn fallback<script type="module" src="\/ChosenPicachu\/assets\/fallback\.js">/);
  });

  test('should send a page asked for without its slash to the address with it', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/users'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 301/);
    expect(answer).toMatch(/\r\nlocation: \/ChosenPicachu\/users\/\r\n/i);
  });

  test('should tell the browser to keep no copy of a page it draws', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/users/'));
    stage.kill();

    expect(answer).toMatch(/\r\ncache-control: no-store\r\n/i);
  });

  test('should tell the browser to keep no copy of a page that failed to draw', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/broken/'));
    stage.kill();

    expect(answer).toMatch(/\r\ncache-control: no-store\r\n/i);
  });

  test('should answer a page that fails to draw with a server error', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/broken/'));
    stage.kill();

    expect(answer).toMatch(/^HTTP\/1\.1 500/);
    expect(answer).toContain('the users page would not draw');
  });

  test('should serve the stage’s own environment, never the one the build was made with', async () => {
    const {stage, port} = await stageUp({STAGE_RENDER: 'on', STAGE_SITE: usersPageBuild()});

    const answer = await answerTo(port, get('/ChosenPicachu/env.js'));
    stage.kill();

    expect(answer).toContain('"feedbackToken":"recorded"');
  });
});
