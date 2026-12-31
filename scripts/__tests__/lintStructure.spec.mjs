import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {afterAll} from 'vitest';
import {ownDirectoryOver, structure} from '../lint/structure/index.mjs';

const checkoutPath = path => join(process.cwd(), path);
const withIndex = checkoutPath('src/banners/Probe.ts');
const inNoDirectory = checkoutPath('src/components/NoSuchDirectory/Probe.ts');
const home = checkoutPath('src/pages/Home/Probe.tsx');
const backend = checkoutPath('backend/users/Probe.ts');

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}}
}});

tester.run('one-export', structure.rules['one-export'], {
  valid: [
    {name: 'should accept one module', code: 'export const banners = {};', filename: withIndex},
    {name: 'should accept a module built by a function, and its types', code: 'export const banners = () => ({}); export type Side = string;', filename: withIndex},
    {name: 'should count no exports in a route module that a page address is mapped to', code: 'export const Room = 1; export const ErrorBoundary = 2;', filename: checkoutPath('src/pages/Demos/DragAndDrop/dropAcceptancePart/route.tsx')}
  ],
  invalid: [
    {name: 'should refuse a second exported value', code: 'export const one = 1; export const two = 2;', filename: withIndex, errors: 1}
  ]
});

tester.run('through-index', structure.rules['through-index'], {
  valid: [
    {name: 'should accept a dynamic import of a path worked out as the code runs', code: 'const opened = path => import(path);', filename: home},
    {name: 'should accept an import of the directory', code: "import {bannerChange} from '@banners';", filename: home},
    {name: 'should accept an import of a directory inside another', code: "import {Banners} from '@banners/Banners';", filename: home},
    {name: 'should accept an import of a file from inside its own directory', code: "import {sideParam} from './params';", filename: withIndex},
    {name: 'should accept an import of a file named as read directly', code: "import {modifierKeys} from '@components/modifierKeys';", filename: home},
    {name: 'should accept a style sheet in the component’s own directory', code: "import './Banners.css';", filename: checkoutPath('src/banners/Banners/Banners.tsx')},
    {name: 'should accept a style sheet in a directory above the component', code: "import '../Accordions.css';", filename: checkoutPath('src/pages/Demos/Accordions/platformPart/Probe.tsx')},
    {name: 'should accept a style sheet from elsewhere read as text for a listing', code: "import sheet from '@components/Menu/Menu.css?sample';", filename: home},
    {name: 'should accept a backend’s import of a file named as read directly', code: "import {fibs} from '@components/fibs';", filename: backend},
    {name: 'should accept a backend’s import of the file it alone reads directly', code: "import {Person} from '@components/roster/profile';", filename: backend},
    {name: 'should accept a backend’s import of a file beside it', code: "import {respond} from './respond';", filename: backend}
  ],
  invalid: [
    {name: 'should refuse a style sheet from a directory that doesn’t hold the component', code: "import '@components/Menu/Menu.css';", filename: home, errors: [{message: /^@components\/Menu\/Menu\.css is in src\/components\/Menu, which doesn’t hold this file/}]},
    {name: 'should refuse a style sheet from a directory below the component’s', code: "import './PileExhibit/PileExhibit.css';", filename: checkoutPath('src/pages/Demos/ZIndex/Probe.tsx'), errors: 1},
    {name: 'should refuse a backend’s import past a directory’s index', code: "import {ids} from '@components/ids';", filename: backend, errors: [{message: /^@components\/ids is inside src\/components;/}]},
    {name: 'should refuse a page’s import of the file only the backend reads directly', code: "import {Person} from '@components/roster/profile';", filename: home, errors: 1},
    {name: 'should refuse a re-export of a file inside another directory', code: "export {ids} from '@components/ids';", filename: home, errors: 1},
    {name: 'should refuse a re-export of everything in a file inside another directory', code: "export * from '@components/ids';", filename: home, errors: 1},
    {name: 'should refuse a dynamic import of a file inside another directory', code: "const ids = import('@components/ids');", filename: home, errors: 1},
    {name: 'should refuse an import past another directory\'s index', code: "import {bannerNews} from '@banners/bannerNews';", filename: home, errors: 1},
    {name: 'should refuse an import of a file beside one named as read directly', code: "import {ids} from '@components/ids';", filename: home, errors: 1}
  ]
});

const componentPath = checkoutPath('src/components/market/Probe.ts');
const controlPath = checkoutPath('src/components/Menu/Probe.ts');
const componentSpecPath = checkoutPath('src/components/market/__tests__/Probe.spec.ts');
const reachesUp = [{message: /^src\/components\/market\/.* is in src\/components, which imports nothing from a page/}];

tester.run('no-page-in-a-component', structure.rules['no-page-in-a-component'], {
  valid: [
    {name: 'should accept a component that imports another component', code: "import {store} from '@components/store';", filename: componentPath},
    {name: 'should accept a component that imports the shell’s page', code: "import {usePopoverClosing} from '@page/popoverClosing';", filename: controlPath},
    {name: 'should accept a page that imports a page', code: "import {openingChoices} from '@pages/Gallery';", filename: home}
  ],
  invalid: [
    {name: 'should refuse a component that imports from a page', code: "import {openingChoices} from '@pages/Gallery';", filename: componentPath, errors: reachesUp},
    {name: 'should refuse a component that reaches a page by a relative path', code: "import {openingChoices} from '../../pages/Gallery';", filename: componentPath, errors: reachesUp},
    {name: 'should refuse a component that exports from a page', code: "export {openingChoices} from '@pages/Gallery';", filename: componentPath, errors: reachesUp},
    {name: 'should refuse a component that exports everything a page does', code: "export * from '@pages/Gallery';", filename: componentPath, errors: reachesUp},
    {name: 'should refuse a component that loads a page when asked', code: "const page = () => import('@pages/Gallery');", filename: componentPath, errors: reachesUp},
    {name: 'should refuse a component that reads a page’s source', code: "import source from '@pages/Gallery/openingChoices.ts?sample';", filename: componentPath, errors: reachesUp},
    {name: 'should refuse a component’s spec that imports from a page', code: "import {demosAt} from '@pages/Demos/__test_support';", filename: componentSpecPath, errors: reachesUp}
  ]
});

const shellRefusals = [{message: /^src\/components\/market\/.* is in a domain, which imports only from src\/components and src\/transport/}];

tester.run('no-shell-in-a-domain', structure.rules['no-shell-in-a-domain'], {
  valid: [
    {name: 'should accept a domain that imports the transport', code: "import {HTTPError} from '@transport';", filename: componentPath},
    {name: 'should accept a domain that imports another component', code: "import {store} from '@components/store';", filename: componentPath},
    {name: 'should accept a domain’s spec that imports the site’s test support', code: "import {server} from '@__test_support/server';", filename: componentSpecPath},
    {name: 'should accept a control that imports the page', code: "import {usePopoverClosing} from '@page/popoverClosing';", filename: controlPath},
    {name: 'should accept a loose component that imports the page', code: "import {usePopoverClosing} from '@page/popoverClosing';", filename: checkoutPath('src/components/Probe.ts')},
    {name: 'should accept a domain that imports another package', code: "import {maybe} from '@ryandur/sand';", filename: componentPath},
    {name: 'should accept a control that imports the router', code: "import {useNavigate} from 'react-router';", filename: controlPath},
    {name: 'should accept a page that imports the page', code: "import {usePagePaints} from '@page/pagePaints';", filename: home}
  ],
  invalid: [
    {name: 'should refuse a domain that imports the page', code: "import {usePagePaints} from '@page/pagePaints';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports only a type of the page', code: "import type {Listing} from '@page';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the environment', code: "import {useEnvironment} from '@environment';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the banners', code: "import {bannerChange} from '@banners';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the feedback', code: "import {FeedbackDraftProvider} from '@feedback';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the navigation', code: "import {Paths} from '@navigation';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the frame', code: "import {SideNav} from '@frame';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports a file at the root of src', code: "import {SiteProviders} from '../../SiteProviders';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that reaches the page by a relative path', code: "import {usePagePaints} from '../../page/pagePaints';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain’s own code that imports the site’s test support', code: "import {server} from '@__test_support/server';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain’s spec that imports the page', code: "import {PagePaintsContext} from '@page/pagePaints';", filename: componentSpecPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the router', code: "import {useNavigate} from 'react-router';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports from a part of the router', code: "import {RouterProvider} from 'react-router/dom';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain that imports the router’s own package for Node', code: "import {createReadableStreamFromReadable} from '@react-router/node';", filename: componentPath, errors: shellRefusals},
    {name: 'should refuse a domain’s spec that imports the router', code: "import {MemoryRouter} from 'react-router';", filename: componentSpecPath, errors: shellRefusals}
  ]
});

tester.run('index-top-level', structure.rules['index-top-level'], {
  valid: [
    {name: 'should not judge a file that is not an index', code: "export * from './placement';", filename: withIndex},
    {name: 'should count an import of a top-level directory by its bare alias, as src imports http from @transport', code: "export {http} from './http';", filename: checkoutPath('src/transport/index.ts')},
    {name: 'should accept an index that exports only a type', code: "export type {Workers} from './environment';", filename: checkoutPath('src/transport/index.ts')},
    {name: 'should accept an index that declares what it exports', code: 'export const banners = {};', filename: checkoutPath('src/banners/index.ts')},
    {name: 'should accept a file that is not an index and exports nothing', code: 'export {};', filename: withIndex}
  ],
  invalid: [
    {name: 'should refuse an index that exports nothing', code: 'export {};', filename: checkoutPath('src/banners/index.ts'), errors: [{message: /^src\/banners\/index\.ts exports nothing/}]},
    {name: 'should refuse an index with only an import', code: "import './Banners.css';", filename: checkoutPath('src/banners/index.ts'), errors: [{message: /^src\/banners\/index\.ts exports nothing/}]},
    {name: 'should refuse an index that exports everything unnamed', code: "export * from './placement';", filename: checkoutPath('src/banners/index.ts'), errors: [{messageId: 'broken'}]},
    {name: 'should refuse an index that exports from a nested directory', code: "export {x} from './__tests__/x';", filename: checkoutPath('src/banners/index.ts'), errors: 1}
  ]
});

tester.run('by-feature', structure.rules['by-feature'], {
  valid: [
    {name: 'should accept a directory named for a feature', code: 'export const x = 1;', filename: withIndex},
    {name: 'should accept a file named for a context', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/plates/platesContext.ts')},
    {name: 'should accept a directory whose name only starts with context', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/contextMenu/Probe.ts')}
  ],
  invalid: [
    {name: 'should refuse a directory named for a kind of file', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/utils/Probe.ts'), errors: 1},
    {name: 'should refuse a directory named Context', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/Context/Probe.ts'), errors: [{message: 'Context names a React mechanism; name the folder for what it holds'}]},
    {name: 'should refuse a directory named contexts', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/contexts/Probe.ts'), errors: 1},
    {name: 'should refuse a directory whose name ends in Context', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/PlatesContext/Probe.ts'), errors: 1},
    {name: 'should refuse a directory with a dash', code: 'export const x = 1;', filename: checkoutPath('src/pages/Home/flat-plates/Probe.ts'), errors: [{message: 'flat-plates has a dash; a directory is camelCase, or PascalCase for a component or a page'}]}
  ]
});

const directories = mkdtempSync(join(tmpdir(), 'directories-'));
const inDirectories = path => join(directories, 'src', path);
[
  'banners/Banners.tsx',
  'pages/Alone/Alone.tsx', 'pages/Alone/index.ts', 'pages/Alone/__tests__/Alone.spec.tsx', 'pages/Alone/__test_support/alone.ts',
  'pages/Dressed/Dressed.tsx', 'pages/Dressed/Dressed.css', 'pages/Dressed/index.ts',
  'pages/Unmapped/route.tsx',
  'pages/Nested/Nested.tsx', 'pages/Nested/index.ts', 'pages/Nested/lone/lone.ts',
  'pages/Holder/Holder.tsx', 'pages/Holder/index.ts', 'pages/Holder/pair/one.ts', 'pages/Holder/pair/other.ts',
  'pages/Holder/.DS_Store'
].map(inDirectories).forEach(file => {
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, '');
});
afterAll(() => rmSync(directories, {recursive: true}));

tester.run('directory-earned', structure.rules['directory-earned'], {
  valid: [
    {name: 'should accept a component with its style sheet', code: 'export const x = 1;', filename: inDirectories('pages/Dressed/Dressed.tsx')},
    {name: 'should accept a file beside a directory that earns its own', code: 'export const x = 1;', filename: inDirectories('pages/Holder/Holder.tsx')},
    {name: 'should accept a directory that holds only a route module', code: 'export const x = 1;', filename: checkoutPath('src/pages/Practice/SavedTab/route.tsx')},
    {name: 'should accept a single file directly under src', code: 'export const x = 1;', filename: inDirectories('banners/Banners.tsx')},
    {name: 'should say nothing of a directory that isn\'t on the disk', code: 'export const x = 1;', filename: inNoDirectory}
  ],
  invalid: [
    {
      name: 'should refuse a single file, whatever index, specs and test support are beside it', code: 'export const x = 1;', filename: inDirectories('pages/Alone/Alone.tsx'),
      errors: [{message: 'Alone holds one member besides its index, its specs and its test support, and two earn a directory (.claude/rules/architecture.md)'}]
    },
    {name: 'should refuse a lone file that no page address is mapped to, though it has a route module\'s name', code: 'export const x = 1;', filename: inDirectories('pages/Unmapped/route.tsx'), errors: 1},
    {name: 'should refuse a file whose only neighbor is a directory of one', code: 'export const x = 1;', filename: inDirectories('pages/Nested/Nested.tsx'), errors: 1},
    {name: 'should refuse both a directory of one and the directory it was to earn', code: 'export const x = 1;', filename: inDirectories('pages/Nested/lone/lone.ts'), errors: 2}
  ]
});

const owned = mkdtempSync(join(tmpdir(), 'owned-'));
const inOwned = path => join(owned, 'src', path);
const inOwnedBackend = path => join(owned, 'backend', path);
Object.entries({
  'demos/ReplayButton.css': '.replay { .arrow { margin: 0; } }',
  'demos/ReplayButton/ReplayButton.tsx': "import '../ReplayButton.css';",
  'demos/ReplayButton/ReplayArrow.tsx': '<path className="arrow"/>',
  'demos/AnnotatedListing.css': '.annotated-listing { .piece { margin: 0; } }',
  'demos/AnnotatedListing/AnnotatedListing.tsx': "import '../AnnotatedListing.css';",
  'demos/tables/MarkupListing.tsx': '<li className="piece"/>',
  'drawing/Diagram.css': '.diagram { .arrow { margin: 0; } }',
  'drawing/Diagram.tsx': "import './Diagram.css';",
  'drawing/Arrow.tsx': '<polyline className="arrow drawn"/>',
  'steps/Story.tsx': "import {useOpening} from './useOpening';\nimport {openings} from './openings';\nimport {marks} from './marks';\nimport {Tally} from './Tally';",
  'steps/Tally.tsx': "import {useStepCount} from './useStepCount';\nimport {marks} from './marks';",
  'steps/index.ts': "export {openings} from './openings';",
  'steps/useStepCount.ts': "import {StepCountContext} from './stepCountContext';",
  'steps/stepCountContext.ts': '',
  'steps/useOpening.ts': '',
  'steps/openings.ts': "import {openingNames} from './openingNames';",
  'steps/openingNames.ts': '',
  'steps/marks.ts': '',
  'steps/__tests__/useOpening.spec.ts': "import {useOpening} from '../useOpening';",
  'focus/FocusProvider.tsx': "import {places} from './places';",
  'focus/places.ts': '',
  'workspacePart/WorkspacePart.tsx': "import {words} from './words';",
  'workspacePart/BackLine.tsx': '',
  'workspacePart/words.ts': '',
  'grids/Table.tsx': "import './Table.css';",
  'grids/Row.tsx': '',
  'grids/Table.css': '.table { margin: 0; }',
  'grids/ServerNote.tsx': "import {serverWords} from './serverWords';",
  'grids/serverWords.ts': '',
  'grids/Total.tsx': "import {tradesTotal} from './tradesTotal';",
  'grids/tradesTotal.ts': "import {TradesContext} from './tradesContext';",
  'grids/tradesContext.ts': '',
  'styles/ink.css': '.ink { margin: 0; }',
  'tabs/TabBar.css': '.tabbed { margin: 0; }',
  'tabs/TabBar.tsx': "import './TabBar.css';",
  'tabs/TabLink.tsx': "<NavLink className={({isActive}) => classes.of(isActive && 'ink', 'tabbed')}/>",
  'clocks/GameClock.css': '.ticking { margin: 0; }',
  'clocks/GameClock.tsx': "import './GameClock.css';",
  'clocks/SideClock.tsx': "const sideLook = {running: 'ticking'};",
  'notes/Note.css': '.note { &.ink { margin: 0; } }',
  'notes/Note.tsx': "import './Note.css';",
  'notes/Aside.tsx': '<p className={note ? "ink" : ""}/>',
  'notes/readNote.ts': "const read = 'note';",
  'club/route.tsx': "import {ClubPage} from './ClubPage';",
  'club/ClubPage.tsx': "import './ClubPage.css';\nimport '../ClubBorder.css';\nimport {clubWords} from './clubWords';",
  'club/ClubPage.css': '',
  'ClubBorder.css': '',
  'club/clubWords.ts': '',
  'club/Door.tsx': "import './Door.css';",
  'club/Door.css': '',
  'frame/build.ts': "import table from '../grids/Table.css?frame';"
}).forEach(([path, text]) => {
  mkdirSync(dirname(inOwned(path)), {recursive: true});
  writeFileSync(inOwned(path), text);
});
mkdirSync(inOwnedBackend('users'), {recursive: true});
writeFileSync(inOwnedBackend('users/answer.ts'), "import {serverWords} from '../../src/grids/serverWords';");
afterAll(() => rmSync(owned, {recursive: true}));

tester.run('own-directory', ownDirectoryOver(join(owned, 'src'), [join(owned, 'backend')]), {
  valid: [
    {name: 'should accept a helper in a directory named for its component', code: "import {words} from './words';", filename: inOwned('workspacePart/WorkspacePart.tsx')},
    {name: 'should accept a helper in a directory that holds no other component', code: "import {places} from './places';", filename: inOwned('focus/FocusProvider.tsx')},
    {name: 'should accept a helper two components use', code: "import {marks} from './marks';", filename: inOwned('steps/Tally.tsx')},
    {name: 'should accept a helper the directory’s index hands out', code: "import {openings} from './openings';", filename: inOwned('steps/Story.tsx')},
    {name: 'should accept a hook beside the context it reads', code: "import {useStepCount} from './useStepCount';", filename: inOwned('steps/Tally.tsx')},
    {name: 'should accept a style sheet a component beside it wears', code: "import './Diagram.css';", filename: inOwned('drawing/Diagram.tsx')},
    {name: 'should accept a style sheet a component further down wears', code: "import '../AnnotatedListing.css';", filename: inOwned('demos/AnnotatedListing/AnnotatedListing.tsx')},
    {name: 'should accept a style sheet a frame wears too', code: "import './Table.css';", filename: inOwned('grids/Table.tsx')},
    {name: 'should accept a page’s style sheet beside its route', code: "import './ClubPage.css';", filename: inOwned('club/ClubPage.tsx')},
    {name: 'should accept a style sheet whose class another component chooses in a function', code: "import './TabBar.css';", filename: inOwned('tabs/TabBar.tsx')},
    {name: 'should accept a style sheet whose class another component holds in a look', code: "import './GameClock.css';", filename: inOwned('clocks/GameClock.tsx')},
    {name: 'should accept a helper the backend uses too', code: "import {serverWords} from './serverWords';", filename: inOwned('grids/ServerNote.tsx')},
    {name: 'should leave a component only one other uses to the review', code: "import {Tally} from './Tally';", filename: inOwned('steps/Story.tsx')},
    {name: 'should leave what a module uses to the review', code: "import {openingNames} from './openingNames';", filename: inOwned('steps/openings.ts')}
  ],
  invalid: [
    {
      name: 'should refuse a style sheet above the directory of the one component that wears it, though a part of that component does too', code: "import '../ReplayButton.css';", filename: inOwned('demos/ReplayButton/ReplayButton.tsx'),
      errors: [{message: /^only ReplayButton uses \.\.\/ReplayButton\.css; it belongs beside ReplayButton, in .*src\/demos\/ReplayButton \(\.claude\/rules\/architecture\.md\)$/}]
    },
    {
      name: 'should refuse a hook lying among other components, though a spec reads it', code: "import {useOpening} from './useOpening';", filename: inOwned('steps/Story.tsx'),
      errors: [{message: /^only Story uses \.\/useOpening; the two belong in a directory of their own, .*/}]
    },
    {name: 'should refuse a style sheet beside a route that only another component there wears', code: "import './Door.css';", filename: inOwned('club/Door.tsx'), errors: 1},
    {name: 'should refuse a page’s style sheet above the page’s directory', code: "import '../ClubBorder.css';", filename: inOwned('club/ClubPage.tsx'), errors: 1},
    {name: 'should refuse a page’s helper lying among other components', code: "import {clubWords} from './clubWords';", filename: inOwned('club/ClubPage.tsx'), errors: 1},
    {name: 'should refuse a style sheet that shares only the site’s own words with another component', code: "import './Note.css';", filename: inOwned('notes/Note.tsx'), errors: 1},
    {name: 'should refuse a helper that reads a context beside it and is no hook', code: "import {tradesTotal} from './tradesTotal';", filename: inOwned('grids/Total.tsx'), errors: 1}
  ]
});

const drawn = name => `export const ${name}: FC = () => null;`;

tester.run('component-name', structure.rules['component-name'], {
  valid: [
    {name: 'should accept a letter A that ends a component’s name', code: 'const SideA = () => null;', filename: home},
    {name: 'should accept a noun with its kind last', code: drawn('NestedContextExhibit'), filename: home},
    {name: 'should accept a word that only opens with an article\'s letters', code: drawn('AnchoredMenu') + drawn('ThemeDial'), filename: home},
    {name: 'should accept initials that hold an A', code: drawn('MuseumAPILink'), filename: home},
    {name: 'should accept a value that is no component', code: 'export const TheKinds = [1, 2];', filename: home}
  ],
  invalid: [
    {name: 'should refuse whether in a component’s name', code: 'const WhetherRoom = () => null;', filename: home, errors: 1},
    {name: 'should refuse an article that opens the name', code: drawn('TheNeighbor'), filename: home, errors: [{message: 'TheNeighbor has The in it; name a component with the noun for what it is (.claude/rules/components.md)'}]},
    {name: 'should refuse an article inside the name', code: drawn('StartAGame'), filename: home, errors: 1},
    {name: 'should refuse a question word', code: drawn('WhyThePopoverWins'), filename: home, errors: 1},
    {name: 'should refuse a question word at the end', code: drawn('PlaceWhere'), filename: home, errors: 1},
    {name: 'should refuse a word that opens a clause', code: drawn('ItemWeLifted') + drawn('NeighborThatSlides'), filename: home, errors: 2},
    {name: 'should refuse To and As', code: drawn('ToSavedTab') + drawn('RenamingAsWritten'), filename: home, errors: 2},
    {name: 'should refuse Once, Until and It', code: drawn('DrawnOnceHydrated') + drawn('SignUntilLoaded') + drawn('PopoverWithItOpen'), filename: home, errors: 3},
    {name: 'should refuse a component the file keeps to itself', code: 'const TheRow = ({name}) => <li>{name}</li>;', filename: home, errors: 1},
    {name: 'should refuse a component written as a function', code: 'function TheRow() { return <li/>; }', filename: home, errors: 1}
  ]
});

const twins = mkdtempSync(join(tmpdir(), 'twins-'));
['MeasuredPanel.tsx', 'measuredPanel.ts', 'fold.ts', 'fold.spec.ts'].forEach(name => writeFileSync(join(twins, name), ''));
afterAll(() => rmSync(twins, {recursive: true}));

const nounWanted = [{messageId: 'broken'}];
const homeModule = checkoutPath('src/pages/Home/probe.ts');
const testSupport = checkoutPath('src/components/roster/__test_support/Probe.ts');

tester.run('noun-name', structure.rules['noun-name'], {
  valid: [
    {name: 'should accept a type named with a noun', code: "type DrawAsked = {type: 'drawAsked'};", filename: home},
    {name: 'should accept a value named with a noun', code: 'export const deskQuery = {hidden: true};', filename: home},
    {name: 'should accept a word that only starts like a refused one', code: 'export type AnchorTheme = {}; export const whatsoever = 1;', filename: home},
    {name: 'should accept an acronym that starts with an A', code: 'export type AICArt = {};', filename: home},
    {name: 'should accept a letter A that ends a name', code: 'export type SideA = {}; export const planA = 1;', filename: home},
    {name: 'should accept a destructured value named with a noun', code: 'export const {patience, ...others} = {};', filename: home},
    {name: 'should leave an exported function’s parameters alone', code: 'export function placed(where, {a}, ...that) {}', filename: home},
    {name: 'should leave a component exported by name to component-name', code: 'const TheRoom = () => null; export {TheRoom};', filename: home},
    {name: 'should leave a private value alone', code: 'const whatIsLeft = 1;', filename: home},
    {name: 'should leave a name to the file that declares it', code: "export {howItEnds} from './ending';", filename: home},
    {name: 'should leave a component to component-name', code: 'export const TheRoom = () => null;', filename: home},
    {name: 'should accept a builder in test support, named for the one thing it makes', code: 'export const aUser = () => ({}); export function anAddress() {}', filename: testSupport},
    {name: 'should accept a builder in the journeys’ test support', code: 'export const aPiece = () => ({});', filename: checkoutPath('e2e/__test_support/Probe.ts')}
  ],
  invalid: [
    {name: 'should refuse a name with why in it', code: 'export const whyItLeft = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse a name with when in it', code: 'export const whenItLeft = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse a name with which in it', code: 'export const whichRoom = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse a name with whether in it', code: 'export const whetherItLeft = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse a name with whom in it', code: 'export const whomItLeft = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse a name with whose in it', code: 'export const whoseRoom = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse a name with that in it', code: 'export const roomThatLeft = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse an enum with a question word', code: 'enum WhatKind {}', filename: home, errors: nounWanted},
    {name: 'should refuse a type once when it is exported by name', code: 'type WhatKind = {}; export type {WhatKind};', filename: home, errors: nounWanted},
    {name: 'should refuse a destructured value with a question word', code: 'export const {whatIsLeft} = {};', filename: home, errors: nounWanted},
    {name: 'should refuse the new name a re-export gives', code: "export {left as whatIsLeft} from './left';", filename: home, errors: nounWanted},
    {name: 'should refuse the new name a re-export gives in quotes', code: "export {left as 'what is left'} from './left';", filename: home, errors: nounWanted},
    {name: 'should refuse the name a file’s exports are gathered under', code: "export * as whatIsLeft from './left';", filename: home, errors: nounWanted},
    {name: 'should refuse a capitalized function with an article in a file that draws nothing', code: 'export const TheRoom = () => null;', filename: homeModule, errors: nounWanted},
    {name: 'should refuse an article inside a builder’s name, and name that one', code: 'export const aUserAsAnAdmin = () => ({});', filename: testSupport, errors: [{message: /^aUserAsAnAdmin has An in it/}]},
    {name: 'should refuse a private type with a question word', code: 'type HowItAnswers = {};', filename: home, errors: nounWanted},
    {name: 'should refuse a type that is a question word alone', code: 'type Where = {};', filename: home, errors: nounWanted},
    {name: 'should refuse an interface with an article', code: 'interface TheRoom {}', filename: home, errors: nounWanted},
    {name: 'should refuse an exported value with a question word', code: 'export const whatIsLeft = 1;', filename: home, errors: nounWanted},
    {name: 'should refuse an exported function with an article', code: 'export function askedAboutADraw() {}', filename: home, errors: nounWanted},
    {name: 'should refuse a value under the name it is exported by', code: 'const left = 1; export {left as whatIsLeft};', filename: home, errors: nounWanted},
    {name: 'should refuse a builder outside test support', code: 'export const aUser = () => ({});', filename: home, errors: nounWanted},
    {name: 'should refuse a type in test support that starts with an article', code: 'export type AUser = {};', filename: testSupport, errors: nounWanted},
    {name: 'should refuse an article inside a name in test support', code: 'export const asOnADesk = {};', filename: testSupport, errors: nounWanted},
    {name: 'should refuse an article on a plain object in test support', code: 'export const aDeskQuery = {hidden: true};', filename: testSupport, errors: nounWanted},
    {name: 'should refuse an article on a type in test support, whatever its case', code: 'export type aUser = {};', filename: testSupport, errors: nounWanted},
    {name: 'should refuse a builder with a question word after its article', code: 'export const aUserWhoLeft = () => ({});', filename: testSupport, errors: nounWanted},
    {name: 'should refuse a name in test support that starts with the', code: 'export const theUser = {};', filename: testSupport, errors: nounWanted}
  ]
});

tester.run('no-file-ending', structure.rules['no-file-ending'], {
  valid: [
    {name: 'should accept an import without its ending', code: "import {header} from './header';", filename: home},
    {name: 'should accept a file read with a query', code: "import path from './header.ts?path';", filename: home},
    {name: 'should accept a style sheet', code: "import './Home.css';", filename: home},
    {name: 'should accept a package whose name ends as a file does', code: "import {some} from 'package/some.ts';", filename: home},
    {name: 'should accept a package with a scope whose file is named with its ending', code: "import {some} from '@some/package/some.js';", filename: home},
    {name: 'should accept an ending in a script, which Node reads', code: "import {structure} from '../lint/structure/index.mjs';", filename: checkoutPath('scripts/probe.mjs')},
    {name: 'should accept an ending in the drawings, which the config of Vite reads', code: "import {drawing} from './drawing.ts';", filename: checkoutPath('src/pages/Practice/drawings/probe.ts')}
  ],
  invalid: [
    {name: 'should refuse a .ts ending', code: "import {header} from './header.ts';", filename: home, errors: [{message: './header.ts names its file\'s ending, and an import of code leaves it out everywhere but in src/pages/Practice/drawings/ (.claude/rules/modules.md)'}]},
    {name: 'should refuse a .js ending, which the type check reads as the .ts file', code: "import {header} from './header.js';", filename: home, errors: 1},
    {name: 'should refuse a .tsx ending', code: "import {Header} from './Header.tsx';", filename: home, errors: 1},
    {name: 'should refuse an ending on an alias', code: "import {arrays} from '@components/arrays.ts';", filename: home, errors: 1},
    {name: 'should refuse an ending on an export from another file', code: "export {header} from './header.ts';", filename: home, errors: 1},
    {name: 'should refuse an ending on an import that waits until it is needed', code: "const page = import('./Page.tsx');", filename: home, errors: 1},
    {name: 'should refuse an ending on an export of all that another file holds', code: "export * from './header.ts';", filename: home, errors: 1}
  ]
});

tester.run('file-name-case', structure.rules['file-name-case'], {
  valid: [
    {name: 'should accept a module beside its own spec', code: 'export const fold = {};', filename: join(twins, 'fold.ts')},
    {name: 'should accept a module in a camelCase file', code: 'export const pageFocus = {};', filename: checkoutPath('src/page/pageFocus.ts')},
    {name: 'should accept a context in a camelCase file', code: 'export const PageFocusContext = createContext(true);', filename: checkoutPath('src/page/pageFocusContext.ts')},
    {name: 'should accept a context in a camelCase .tsx file', code: 'export const PageFocusContext = createContext(true);', filename: checkoutPath('src/page/pageFocusContext.tsx')},
    {name: 'should accept a context exported by name in a camelCase .tsx file', code: 'const PageFocusContext = createContext(true); export {PageFocusContext};', filename: checkoutPath('src/page/pageFocusContext.tsx')},
    {name: 'should accept a capitalized list in a camelCase .tsx file', code: 'export const Steps = [1, 2];', filename: checkoutPath('src/page/steps.tsx')},
    {name: 'should accept a type-only module in a camelCase file', code: 'export type Ellipse = {x: number};', filename: checkoutPath('src/pages/Home/plates/motions/ellipse.ts')},
    {name: 'should accept a hook in a camelCase .tsx file', code: 'export const useShown = () => null;', filename: checkoutPath('src/page/useShown.tsx')},
    {name: 'should accept a component in a PascalCase file', code: 'export const Header: FC = () => null;', filename: checkoutPath('src/page/Header.tsx')},
    {name: 'should accept a component exported by name in a PascalCase file', code: 'const Header: FC = () => null; export {Header};', filename: checkoutPath('src/page/Header.tsx')},
    {name: 'should accept a route module, whose name the router sets', code: 'export const Room: FC = () => null;', filename: checkoutPath('src/pages/Home/route.tsx')},
    {name: 'should accept a component declared as a function in a PascalCase file', code: 'export function Header() { return null; }', filename: checkoutPath('src/page/Header.tsx')},
    {name: 'should accept a component made with a function expression in a PascalCase file', code: 'export const Header = function () { return null; };', filename: checkoutPath('src/page/Header.tsx')},
    {name: 'should accept a hook beside a type exported on its own in a camelCase .tsx file', code: "export type {Shown} from './shown'; export const useShown = () => null;", filename: checkoutPath('src/page/useShown.tsx')},
    {name: 'should accept a hook exported with a type in a camelCase .tsx file', code: 'type Shown = boolean; const useShown = () => null; export {useShown, type Shown};', filename: checkoutPath('src/page/useShown.tsx')},
    {name: 'should accept the root, whose name the router sets', code: 'export const Root: FC = () => null;', filename: checkoutPath('src/root.tsx')},
    {name: 'should accept an entry file, whose name the router sets', code: 'export const Client: FC = () => null;', filename: checkoutPath('src/entry.client.tsx')},
    {name: 'should accept an index that exports a component', code: "export {Header} from './Header';", filename: checkoutPath('src/page/index.tsx')},
    {name: 'should accept a declaration file, named for what it declares', code: 'declare const x: string;', filename: checkoutPath('src/vite-env.d.ts')},
    {name: 'should accept a spec whose name starts with a capital', code: "test('x', () => {});", filename: checkoutPath('src/page/__tests__/Header.spec.tsx')},
    {name: 'should accept a journey whose name starts with a small letter', code: "test('x', () => {});", filename: checkoutPath('e2e/dragSort.e2e.ts')},
    {name: 'should accept a journey whose name starts with a capital', code: "test('x', () => {});", filename: checkoutPath('e2e/Header.e2e.ts')},
    {name: 'should accept a script in camelCase', code: 'export const customMedia = {};', filename: checkoutPath('scripts/customMedia.mjs')}
  ],
  invalid: [
    {name: 'should refuse a module whose name differs from a component’s only by case', code: 'export const measuredPanel = {};', filename: join(twins, 'measuredPanel.ts'), errors: 1},
    {name: 'should refuse a module in a dashed file', code: 'export const homeListing = {};', filename: checkoutPath('src/pages/Home/home-listing.ts'), errors: 1},
    {name: 'should refuse a context in a PascalCase file', code: 'export const PageFocusContext = createContext(true);', filename: checkoutPath('src/page/PageFocusContext.ts'), errors: 1},
    {name: 'should refuse a context in a PascalCase .tsx file', code: 'export const PageFocusContext = createContext(true);', filename: checkoutPath('src/page/PageFocusContext.tsx'), errors: 1},
    {name: 'should refuse a component beside a context in a camelCase file', code: 'const Shown = createContext(true); export const Header: FC = () => null;', filename: checkoutPath('src/page/header.tsx'), errors: 1},
    {name: 'should refuse a component typed FC whatever makes it, in a camelCase file', code: 'export const Header: FC<Props> = memo(Plain);', filename: checkoutPath('src/page/header.tsx'), errors: 1},
    {name: 'should refuse a component with no type in a camelCase file', code: 'export const Header = () => null;', filename: checkoutPath('src/page/header.tsx'), errors: 1},
    {name: 'should refuse a component declared as a function in a camelCase file', code: 'export function Header() { return null; }', filename: checkoutPath('src/page/header.tsx'), errors: 1},
    {name: 'should refuse a hook in a PascalCase file', code: 'export function useShown() { return null; }', filename: checkoutPath('src/page/UseShown.tsx'), errors: 1},
    {name: 'should refuse a component in a camelCase file', code: 'export const Header: FC = () => null;', filename: checkoutPath('src/page/header.tsx'), errors: 1},
    {name: 'should refuse a component exported by name in a camelCase file', code: 'const Header: FC = () => null; export {Header};', filename: checkoutPath('src/page/header.tsx'), errors: 1},
    {name: 'should refuse a tab.tsx outside the pages', code: 'export const Tab: FC = () => null;', filename: checkoutPath('src/components/Menu/tab.tsx'), errors: 1},
    {name: 'should refuse a dashed spec', code: "test('x', () => {});", filename: checkoutPath('src/pages/Users/__tests__/row-menu.spec.tsx'), errors: 1},
    {name: 'should refuse a dashed journey', code: "test('x', () => {});", filename: checkoutPath('e2e/drag-sort.e2e.ts'), errors: 1},
    {name: 'should refuse a dashed script', code: 'module.exports = {frameCss: {}};', filename: checkoutPath('scripts/frame-css.cjs'), errors: 1}
  ]
});
