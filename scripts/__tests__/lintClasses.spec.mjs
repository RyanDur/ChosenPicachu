import parser from '@babel/eslint-parser';
import {ESLint, RuleTester} from 'eslint';
import {mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {classes, classesOver} from '../lint/classes/index.mjs';

const fancyField = join(process.cwd(), 'src/pages/Users/UserInformation/fancyFields/Probe.tsx');
const banners = join(process.cwd(), 'src/banners/Banners/Probe.tsx');
const frameBuild = join(process.cwd(), 'src/pages/Demos/Tables/frame/Probe.ts');
const candle = join(process.cwd(), 'src/pages/Demos/Charts/Candles/Probe.tsx');
const practice = join(process.cwd(), 'src/pages/Practice/Probe.tsx');

const tester = new RuleTester({languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}}});
const unread = name => ({messageId: 'undefined', data: {name}});

const typed = {parser, parserOptions: {
  requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript'], filename: 'Probe.ts'}
}};

tester.run('class-defined', classes.rules['class-defined'], {
  valid: [
    {name: 'should accept a class a sheet reads', code: '<p className="muted-ink"/>', filename: fancyField},
    {name: 'should accept a template whose prefix opens a class', code: 'const p = <p className={`stack-${side}`}/>;', filename: banners},
    {name: 'should read a comparison as no class', code: "const p = <p className={classes.of(state === 'refused' && 'muted-ink')}/>;", filename: fancyField},
    {name: 'should not read an of call on another module as classes', code: "const p = <p className={other.of('no-such-word')}/>;", filename: fancyField},
    {name: 'should not read another member of classes as its list', code: "const p = <p className={classes.joined('no-such-word')}/>;", filename: fancyField},
    {name: 'should not read a computed member of classes as its list', code: "const p = <p className={classes[of]('no-such-word')}/>;", filename: fancyField},
    {name: 'should leave alone a class list read as text', code: 'cell.classList.toString();', filename: fancyField},
    {name: 'should accept a class a classList call adds', code: "cell.classList.add('muted-ink');", filename: fancyField},
    {name: 'should accept a class an html class attribute wears', code: "__htmlClass('fancy muted-ink');", filename: fancyField},
    {name: 'should accept a class a sheet in a folder above reads', code: '<header className="chart-header"/>', filename: candle},
    {name: 'should leave a string constant alone when its name does not end in Look', code: "const heading = 'no-such-word';", filename: fancyField},
    {name: 'should not read a look record\'s keys as classes', code: "const cardLook = {'no-such-word': 'muted-ink'};", filename: fancyField},
    {name: 'should accept a class the frame world imports, in a file inside the frame', code: "cell.classList.add('grabbable');", filename: frameBuild},
    {name: 'should accept a class a drawing\'s sheet reads, in the file that names the sheet', code: "const drawing = {sheet: 'src/pages/Practice/structure/LandmarkMap/LandmarkMap.css'};\nconst partLook = {landmark: 'landmark-box'};", filename: practice}
  ],
  invalid: [
    {name: 'should refuse a class no sheet reads', code: '<p className="no-such-word"/>', filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should refuse a class only another component\'s sheet reads', code: '<p className="fancy"/>', filename: banners, errors: [unread('fancy')]},
    {name: 'should refuse a class only a drawing\'s sheet reads, in a file beside the one that names the sheet', code: '<p className="landmark-box"/>', filename: practice, errors: [unread('landmark-box')]},
    {name: 'should refuse a template prefix no class starts with', code: 'const p = <p className={`nowhere-${side}`}/>;', filename: fancyField, errors: [{messageId: 'unopened', data: {prefix: 'nowhere-'}}]},
    {name: 'should read both sides of a ternary', code: "const p = <p className={on ? 'no-such-word' : 'nor-this'}/>;", filename: fancyField, errors: [unread('no-such-word'), unread('nor-this')]},
    {name: 'should read the right side of &&', code: "const p = <p className={classes.of('muted-ink', on && 'no-such-word')}/>;", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read the classes a className function returns', code: "const p = <NavLink className={() => 'no-such-word'}/>;", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read the class a classList call puts in the place of another', code: "cell.classList.replace('muted-ink', 'no-such-word');", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read what a classList call adds', code: "cell.classList.toggle('no-such-word', on);", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read what an html class attribute wears', code: "__htmlClass('muted-ink no-such-word');", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read what a look constant holds', code: "const cardLook = 'muted-ink no-such-word';", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read each value a look record holds', code: "const cardLook = {quiet: 'muted-ink', loud: 'no-such-word'};", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read a look record checked by satisfies', code: "const cardLook = {quiet: 'muted-ink', loud: 'no-such-word'} satisfies Record<string, string>;", filename: fancyField, languageOptions: typed, errors: [unread('no-such-word')]},
    {name: 'should read a look record said never to be missing', code: "const cardLook = {quiet: 'muted-ink', loud: 'no-such-word'}!;", filename: fancyField, languageOptions: typed, errors: [unread('no-such-word')]},
    {name: 'should read a look constant built by classes.of', code: "const cardLook = classes.of('muted-ink', on && 'no-such-word');", filename: fancyField, errors: [unread('no-such-word')]},
    {name: 'should read both sides of || and ??', code: "const p = <p className={classes.of('no-such-word' || 'nor-this', 'nor-that' ?? 'nor-these')}/>;", filename: fancyField, errors: [unread('no-such-word'), unread('nor-this'), unread('nor-that'), unread('nor-these')]}
  ]
});

tester.run('own-class-first', classes.rules['own-class-first'], {
  valid: [
    {name: 'should accept an own class first', code: '<p className="fancy muted-ink"/>', filename: fancyField},
    {name: 'should accept an element that wears only shared words', code: '<p className="muted-ink bold"/>', filename: fancyField},
    {name: 'should not judge the order of a classes.of call that opens with a condition', code: "const p = <p className={classes.of(on && 'muted-ink', 'fancy')}/>;", filename: fancyField},
    {name: 'should accept an own class before a look constant', code: "const p = <p className={classes.of('fancy', cardLook)}/>;", filename: fancyField},
    {name: 'should not judge a classes.of call that opens with a look constant, whose first word it cannot see', code: "const p = <p className={classes.of(cardLook, 'fancy')}/>;", filename: fancyField}
  ],
  invalid: [
    {name: 'should refuse an own class behind a shared word', code: '<p className="muted-ink fancy"/>', filename: fancyField, errors: [{messageId: 'behind', data: {name: 'fancy'}}]},
    {name: 'should refuse it in a className function too', code: "const p = <NavLink className={() => 'muted-ink fancy'}/>;", filename: fancyField, errors: [{messageId: 'behind', data: {name: 'fancy'}}]},
    {name: 'should refuse it in a classes.of call too', code: "const p = <p className={classes.of('muted-ink', 'fancy')}/>;", filename: fancyField, errors: [{messageId: 'behind', data: {name: 'fancy'}}]},
    {name: 'should refuse it in a look constant too', code: "const cardLook = 'muted-ink fancy';", filename: fancyField, errors: [{messageId: 'behind', data: {name: 'fancy'}}]},
    {name: 'should refuse it in an html class attribute too', code: "__htmlClass('muted-ink fancy');", filename: fancyField, errors: [{messageId: 'behind', data: {name: 'fancy'}}]}
  ]
});

describe('the class rules over html', () => {
  const eslint = new ESLint({overrideConfigFile: true, overrideConfig: [
    {files: ['**/*.html'], plugins: {classes}, processor: 'classes/html'},
    {files: ['**/*.html/*.htmlclasses'], plugins: {classes}, rules: {'classes/class-defined': 'error', 'classes/own-class-first': 'error'}}
  ]});
  const linted = async html => {
    const [{messages}] = await eslint.lintText(html, {filePath: 'src/pages/Users/UserInformation/fancyFields/frame.html'});
    return messages.map(({line, message}) => ({line, message}));
  };

  test('should refuse a class no sheet reads, on the line that wears it', async () => {
    expect(await linted('<p>\n  <span class="muted-ink no-such-word"></span>\n</p>')).toEqual([
      {line: 2, message: '"no-such-word" is read by no sheet beside this file, above it, or in src/styles; a class an element wears is one a sheet near it reads'}
    ]);
  });

  test('should refuse an own class behind a shared word, on the line that wears it', async () => {
    expect(await linted('<p>\n  <span class="muted-ink fancy"></span>\n</p>')).toEqual([
      {line: 2, message: '"fancy" is this element\'s own class and comes first, before the shared words it wears'}
    ]);
  });

  test('should accept a class list a sheet reads, own class first', async () => {
    expect(await linted('<span class="fancy muted-ink"></span>')).toEqual([]);
  });

  test('should leave alone a data attribute whose name ends in class', async () => {
    expect(await linted('<span data-class="no-sheet-reads-this"></span>')).toEqual([]);
  });
});

describe('the class rules in a process that keeps running', () => {
  let src;
  let eslint;
  const sheetAt = () => join(src, 'pages', 'LintProbe.css');
  const findingsIn = async (code, filePath = join(src, 'pages', 'Probe.tsx')) => {
    const [{messages}] = await eslint.lintText(code, {filePath});
    return messages.map(({ruleId}) => ruleId);
  };
  const reads = name => writeFileSync(sheetAt(), `.${name} {\n  display: block;\n}\n`);

  beforeEach(() => {
    src = join(mkdtempSync(join(tmpdir(), 'lint-classes-')), 'src');
    mkdirSync(join(src, 'pages'), {recursive: true});
    mkdirSync(join(src, 'styles'));
    writeFileSync(join(src, 'styles', 'words.css'), '.muted-ink {\n  color: gray;\n}\n');
    eslint = new ESLint({cwd: dirname(src), overrideConfigFile: true, overrideConfig: [
      {files: ['**/*.tsx'], plugins: {classes: classesOver(src)},
        languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}},
        rules: {'classes/class-defined': 'error', 'classes/own-class-first': 'error'}}
    ]});
  });
  afterEach(() => rmSync(dirname(src), {recursive: true, force: true}));

  test('should read a class a sheet began reading after the process started', async () => {
    const code = '<p className="lint-probe-word"/>;';
    expect(await findingsIn(code)).toEqual(['classes/class-defined']);
    reads('lint-probe-word');
    expect(await findingsIn(code)).toEqual([]);
  });

  test('should keep a word src/styles defines shared when a component sheet also reads it', async () => {
    writeFileSync(sheetAt(), '.lint-probe-noun {\n  display: block;\n}\n\n.lint-probe-noun .muted-ink {\n  color: black;\n}\n');
    expect(await findingsIn('<p className="muted-ink lint-probe-noun"/>;')).toEqual(['classes/own-class-first']);
  });

  test('should read a sheet again after it is edited', async () => {
    const code = '<p className="lint-probe-edited"/>;';
    reads('lint-probe-word');
    expect(await findingsIn(code)).toEqual(['classes/class-defined']);
    reads('lint-probe-edited');
    expect(await findingsIn(code)).toEqual([]);
  });

  test('should refuse a class again after its sheet is deleted', async () => {
    const code = '<p className="lint-probe-word"/>;';
    reads('lint-probe-word');
    expect(await findingsIn(code)).toEqual([]);
    rmSync(sheetAt());
    expect(await findingsIn(code)).toEqual(['classes/class-defined']);
  });

  test('should read a style sheet that is a link to one elsewhere', async () => {
    const elsewhere = join(dirname(src), 'Linked.css');
    writeFileSync(elsewhere, '.lint-probe-linked {\n  display: block;\n}\n');
    symlinkSync(elsewhere, join(src, 'pages', 'Linked.css'));

    expect(await findingsIn('<p className="lint-probe-linked"/>;')).toEqual([]);
  });

  test('should skip a folder named like a source file beside the linted file', async () => {
    mkdirSync(join(src, 'pages', 'folder.tsx'));

    expect(await findingsIn('<p className="muted-ink"/>;')).toEqual([]);
  });

  test('should judge a file whose folder is gone by the shared words alone', async () => {
    const code = '<p className="muted-ink lint-probe-word"/>;';
    expect(await findingsIn(code, join(src, 'pages', 'NoSuchFolder', 'Gone.tsx'))).toEqual(['classes/class-defined']);
  });

  test('should put an own class first once a sheet beside it begins reading it', async () => {
    const code = '<p className="muted-ink lint-probe-word"/>;';
    expect(await findingsIn(code)).toEqual(['classes/class-defined']);
    reads('lint-probe-word');
    expect(await findingsIn(code)).toEqual(['classes/own-class-first']);
  });
});

tester.run('no-list-held', classes.rules['no-list-held'], {
  valid: [
    {name: 'should accept classes written on the element', code: '<p className="note paragraph"/>'},
    {name: 'should accept a class read from a record by a state', code: "const clockLook = {out: 'bold'};\nconst p = <p className={classes.of('clock', clockLook[state])}/>;"},
    {name: 'should accept a class name the component is given', code: "const Part = ({className}) => <p className={classes.of('part', className)}/>;"},
    {name: 'should accept a class worked out from a state', code: "const place = open ? 'open' : 'shut';\nconst p = <p className={place}/>;"},
    {name: 'should accept one class built from a template', code: "const tone = 'dark';\nconst swatch = `swatch-${tone}`;\nconst p = <p className={swatch}/>;"},
    {name: 'should accept one class built with a plus', code: "const tone = 'dark';\nconst swatch = 'swatch-' + tone;\nconst p = <p className={swatch}/>;"},
    {name: 'should accept one class joined by a dash', code: "const tone = 'dark';\nconst swatch = ['swatch', tone].join('-');\nconst p = <p className={swatch}/>;"},
    {name: 'should accept one class joined with nothing between', code: "const tone = 'dark';\nconst swatch = ['swatch-', tone].join('');\nconst p = <p className={swatch}/>;"},
    {name: 'should accept the pieces of one class held in an array', code: "const pieces = ['swatch', 'dark'];\nconst p = <p className={pieces.join('-')}/>;"},
    {name: 'should accept a constant that holds one class', code: "const place = 'open';\nconst p = <p className={place}/>;"},
    {name: 'should accept a class picked from what the component is given', code: 'const Row = ({look}) => <p className={look.className}/>;'},
    {name: 'should accept an imported record read by a state', code: "import {minuteLook} from './minuteLook';\nconst p = <p className={minuteLook[kind]}/>;"},
    {name: 'should accept one class chosen by a state', code: "const look = on ? 'closed' : 'open';\nconst p = <p className={look}/>;"},
    {name: 'should accept a name that holds itself', code: 'const look = look;\nconst p = <p className={look}/>;'},
    {name: 'should accept a class an imported function answers', code: "import {pieceLook} from './pieceLook';\nconst p = <p className={pieceLook()}/>;"},
    {name: 'should accept classes a function works out from what it is given', code: "const needs = on => ['ruled', on && 'held'];\nconst p = <p className={classes.of('cell', ...needs(on))}/>;"},
    {name: 'should accept a class a function answers', code: "import {pieceLook} from './pieceLook';\nconst p = <p className={pieceLook.of(side)}/>;"}
  ],
  invalid: [
    {name: 'should refuse a constant that holds the list', code: "const itemLook = 'item unfilled';\nconst p = <li className={itemLook}/>;", errors: [{messageId: 'held', data: {name: 'itemLook'}}]},
    {name: 'should refuse one whatever its name', code: "const card = 'card lifted';\nconst p = <li className={classes.of('item', card)}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse a list worn with a plus', code: "const card = 'card lifted';\nconst p = <li className={card + ' x'}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse a list worn in a joined array', code: "const card = 'card lifted';\nconst p = <li className={[card, 'x'].join(' ')}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse an array worn joined by a space', code: "const card = ['card', 'lifted'];\nconst p = <li className={card.join(' ')}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse a list held as a joined array', code: "const card = ['card', 'lifted'].join(' ');\nconst p = <li className={card}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse a list a template keeps apart by a space it is given', code: "const more = ' lifted';\nconst card = `card${more}`;\nconst p = <li className={card}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse a list joined by a separator held in a name', code: "const space = ' ';\nconst card = ['card', 'lifted'].join(space);\nconst p = <li className={card}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse a list joined by a separator in a template', code: "const card = ['card', 'lifted'].join(` `);\nconst p = <li className={card}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse an array worn joined by a separator held in a name', code: "const space = ' ';\nconst card = ['card', 'lifted'];\nconst p = <li className={card.join(space)}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one joined by classes.of', code: "const card = classes.of('card', 'lifted');\nconst p = <li className={card}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one written as a template', code: 'const card = `card lifted`;\nconst p = <li className={card}/>;', errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one worn in one state', code: "const card = 'card lifted';\nconst p = <li className={on ? card : 'flat'}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one worn while something holds', code: "const card = 'card lifted';\nconst p = <li className={classes.of('item', on && card)}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one held as an array and spread', code: "const cell = ['header-cell', 'cell'];\nconst p = <th className={classes.of('trades', ...cell)}/>;", errors: [{messageId: 'held', data: {name: 'cell'}}]},
    {name: 'should refuse an array spread from an imported object', code: "import {looks} from './looks';\nconst p = <th className={classes.of('trades', ...looks.cell)}/>;", errors: [{messageId: 'unseen', data: {name: 'looks.cell'}}]},
    {name: 'should refuse one a function always answers', code: "const railPath = () => 'path attentive';\nconst p = <a className={railPath()}/>;", errors: [{messageId: 'held', data: {name: 'railPath'}}]},
    {name: 'should refuse one a declared function always answers', code: "function railPath() { return 'path attentive'; }\nconst p = <a className={railPath()}/>;", errors: [{messageId: 'held', data: {name: 'railPath'}}]},
    {name: 'should refuse one an arrow with a body always answers', code: "const railPath = () => { return 'path attentive'; };\nconst p = <a className={railPath()}/>;", errors: [{messageId: 'held', data: {name: 'railPath'}}]},
    {name: 'should refuse one held under a quoted key', code: "const looks = {'runs': 'runs card'};\nconst p = <p className={looks.runs}/>;", errors: [{messageId: 'held', data: {name: 'looks.runs'}}]},
    {name: 'should refuse one an arrow on the element answers', code: "const card = 'card attentive';\nconst p = <NavLink className={({isActive}) => isActive ? card : 'path'}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one held under a second name', code: "const card = 'card attentive';\nconst look = card;\nconst p = <p className={look}/>;", errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse one built from a held class', code: "const card = 'card';\nconst look = classes.of(card, 'attentive');\nconst p = <p className={look}/>;", errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse one with a class that comes and goes', code: "const look = classes.of('card', on && 'closed');\nconst p = <p className={look}/>;", errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse one chosen from two lists', code: "const look = on ? 'card closed' : 'card';\nconst p = <p className={look}/>;", errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse one joined in a template', code: 'const look = `card ${kind}-ink bold`;\nconst p = <p className={look}/>;', errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse one joined by a plus', code: "const look = 'card ' + 'bold';\nconst p = <p className={look}/>;", errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse one given to a part under a name of its own', code: "const look = 'card bold';\nconst p = <Panel panelClassName={look}/>;", errors: [{messageId: 'held', data: {name: 'look'}}]},
    {name: 'should refuse such a function handed to the element', code: "const railPath = () => 'path attentive';\nconst p = <NavLink className={railPath}/>;", errors: [{messageId: 'held', data: {name: 'railPath'}}]},
    {name: 'should refuse an imported name, saying it cannot see what the name holds', code: "import {itemLook} from './itemLook';\nconst p = <li className={itemLook}/>;", errors: [{messageId: 'unseen', data: {name: 'itemLook'}}]},
    {name: 'should refuse one inside a template', code: "const card = 'card lifted';\nconst p = <li className={`item ${card}`}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one worn when nothing else is', code: "const card = 'card lifted';\nconst p = <li className={card || other}/>;", errors: [{messageId: 'held', data: {name: 'card'}}]},
    {name: 'should refuse one kept in an object', code: "const looks = {runs: 'runs card'};\nconst p = <ol className={looks.runs}/>;", errors: [{messageId: 'held', data: {name: 'looks.runs'}}]},
    {name: 'should refuse a name picked from an imported object, saying the same', code: "import {looks} from './looks';\nconst p = <ol className={looks.runs}/>;", errors: [{messageId: 'unseen', data: {name: 'looks.runs'}}]}
  ]
});

tester.run('record-named-look', classes.rules['record-named-look'], {
  valid: [
    {name: 'should accept a record of classes named for a look', code: "const boardLook = {white: 'light-wood', black: 'dark-wood'};"},
    {name: 'should accept a typed one', code: "const boardLook = {white: 'light-wood', black: 'dark-wood'} as const;", languageOptions: typed},
    {name: 'should accept those kept in a look\'s own list', code: "const stepLook = [{white: 'light-wood', black: 'dark-wood'}];"},
    {name: 'should accept one kept in a look\'s own record', code: "const boardLook = {wood: {light: 'light-wood', dark: 'dark-wood'}, turned: 'black-at-the-bottom'};"},
    {name: 'should accept one of two a look picks between', code: "const boardLook = turned ? {white: 'light-wood', black: 'dark-wood'} : {white: 'dark-wood', black: 'light-wood'};"},
    {name: 'should accept one a look falls back to', code: "const boardLook = chosenLook ?? {white: 'light-wood', black: 'dark-wood'};"},
    {name: 'should accept one a look holds only at times', code: "const boardLook = isWooden && {white: 'light-wood', black: 'dark-wood'};"},
    {name: 'should accept one a look\'s function answers', code: "const boardLook = () => ({white: 'light-wood', black: 'dark-wood'});"},
    {name: 'should accept one joined into a look', code: "const boardLook = classes.of('chess-game', {white: 'light-wood', black: 'dark-wood'});"},
    {name: 'should accept a control\'s props, whose words are also classes', code: "const p = <PillGlider choices={[{words: 'closed', value: 'closed'}]}/>;"},
    {name: 'should accept a sample\'s record with a word beside its classes', code: "const needs = {classes: 'ruled-heading focus-ringed', word: 'needs', look: 'paper-filled'};"},
    {name: 'should accept words no sheet reads', code: "const failures = {closed: 'feed-closed', late: 'feed-late'};"},
    {name: 'should accept a class beside something that is not one', code: "const wood = {light: 'light-wood', sides: 2};"},
    {name: 'should accept one class on its own', code: "const places = {game: 'chess-game'};"},
    {name: 'should accept a record of empty words', code: "const said = {white: '', black: ''};"}
  ],
  invalid: [
    {name: 'should refuse a record from a state to its class', code: "const lamp = {connecting: 'lamp-dim-before', streaming: 'lamp-lit-before'};", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one handed to a call', code: "paint({white: 'light-wood', black: 'dark-wood'});", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one a general word names', code: "const looks = {white: 'light-wood', black: 'dark-wood'};", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one whose names are the classes\' own', code: "export const slideClasses = {first: 'sliding-in', again: 'sliding-in-again'} as const;", languageOptions: typed, errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one with a type that names each class', code: "const shoveOf: {[T in 'up' | 'down']: `shoved-${T}`} = {up: 'shoved-up', down: 'shoved-down'};", languageOptions: typed, errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one with several classes to a state, and none to another', code: "const offers = {canMove: 'open-to-move move-dotted', none: ''};", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one kept in another record as a look, since class-defined reads only constants', code: "const feedStatus = {lampLook: {connecting: 'lamp-dim-before', streaming: 'lamp-lit-before'}};", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one that a look only asks about, since class-defined reads what it answers', code: "const boardLook = {white: 'light-wood', black: 'dark-wood'} && 'chess-game';", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one handed to a call in a look, since class-defined reads no call but classes.of', code: "const boardLook = painted({white: 'light-wood', black: 'dark-wood'});", errors: [{messageId: 'unnamed'}]},
    {name: 'should refuse one kept in another record, under the name it has there', code: "const feedStatus = {lamp: {connecting: 'lamp-dim-before', streaming: 'lamp-lit-before'}};", errors: [{messageId: 'unnamed'}]}
  ]
});
