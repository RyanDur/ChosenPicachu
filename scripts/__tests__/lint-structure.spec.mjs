import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {join} from 'node:path';
import {structure} from '../lint/structure.mjs';

const inTheCheckout = path => join(process.cwd(), path);
const withIndex = inTheCheckout('src/banners/Probe.ts');
const withoutIndex = inTheCheckout('src/components/NoSuchDirectory/Probe.ts');
const home = inTheCheckout('src/pages/Home/Probe.tsx');

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}}
}});

tester.run('one-export', structure.rules['one-export'], {
  valid: [
    {name: 'should accept one module', code: 'export const banners = {};', filename: withIndex},
    {name: 'should accept a module built by a function, and its types', code: 'export const banners = () => ({}); export type Side = string;', filename: withIndex}
  ],
  invalid: [
    {name: 'should refuse a second exported value', code: 'export const one = 1; export const two = 2;', filename: withIndex, errors: 1}
  ]
});

tester.run('has-index', structure.rules['has-index'], {
  valid: [
    {name: 'should accept a file in a directory with an index', code: 'export const x = 1;', filename: withIndex},
    {name: 'should ask no index beside a route module', code: 'export default () => null;', filename: inTheCheckout('src/pages/Demos/SavedTab/route.tsx')}
  ],
  invalid: [{name: 'should refuse a file in a directory with no index', code: 'export const x = 1;', filename: withoutIndex, errors: 1}]
});

tester.run('through-index', structure.rules['through-index'], {
  valid: [
    {name: 'should accept an import of the directory', code: "import {Banners} from '@banners';", filename: home},
    {name: 'should accept an import of a file from inside its own directory', code: "import {sideParam} from './params';", filename: withIndex}
  ],
  invalid: [
    {name: 'should refuse an import past another directory\'s index', code: "import {Banners} from '@banners/Banners';", filename: home, errors: 1}
  ]
});

tester.run('index-top-level', structure.rules['index-top-level'], {
  valid: [
    {name: 'should not judge a file that is not an index', code: "export * from './placement';", filename: withIndex},
    {name: 'should count an import of a top-level directory by its bare alias, as src imports http from @transport', code: "export {http} from './http';", filename: inTheCheckout('src/transport/index.ts')}
  ],
  invalid: [
    {name: 'should refuse an index that exports everything unnamed', code: "export * from './placement';", filename: inTheCheckout('src/banners/index.ts'), errors: [{messageId: 'broken'}]},
    {name: 'should refuse an index that exports from a nested directory', code: "export {x} from './__tests__/x';", filename: inTheCheckout('src/banners/index.ts'), errors: 1}
  ]
});

tester.run('by-feature', structure.rules['by-feature'], {
  valid: [{name: 'should accept a directory named for a feature', code: 'export const x = 1;', filename: withIndex}],
  invalid: [{name: 'should refuse a directory named for a kind of file', code: 'export const x = 1;', filename: inTheCheckout('src/pages/Home/utils/Probe.ts'), errors: 1}]
});

tester.run('file-name-case', structure.rules['file-name-case'], {
  valid: [
    {name: 'should accept a module in a camelCase file', code: 'export const pageFocus = {};', filename: inTheCheckout('src/page/pageFocus.ts')},
    {name: 'should accept a component in a PascalCase file', code: 'export const Header: FC = () => null;', filename: inTheCheckout('src/page/Header.tsx')},
    {name: 'should accept a hook in a camelCase .tsx file', code: 'export const useShown = () => null;', filename: inTheCheckout('src/page/useShown.tsx')},
    {name: 'should accept a type-only module in a camelCase file', code: 'export type Ellipse = {x: number};', filename: inTheCheckout('src/pages/Home/plates/ellipse.ts')},
    {name: 'should accept a route module, whose name the framework sets', code: 'export const Room: FC = () => null;', filename: inTheCheckout('src/pages/Home/route.tsx')},
    {name: 'should accept an index', code: "export {x} from './x';", filename: inTheCheckout('src/banners/index.ts')},
    {name: 'should accept a spec in its subject\'s PascalCase', code: "test('x', () => {});", filename: inTheCheckout('src/page/__tests__/Header.spec.tsx')},
    {name: 'should accept a component exported by name in a PascalCase file', code: 'const Header: FC = () => null; export {Header};', filename: inTheCheckout('src/page/Header.tsx')},
    {name: 'should accept a sheet several components share, named for its look', code: "import '../chart-card.css'; export const Pie: FC = () => null;", filename: inTheCheckout('src/pages/Demos/Charts/Pie/Pie.tsx')},
    {name: 'should accept a listed shared sheet imported through an alias', code: "import '@pages/Demos/Charts/chart-card.css'; export const Probe: FC = () => null;", filename: inTheCheckout('src/pages/Home/Probe.tsx')},
    {name: 'should accept a listed shared sheet read as a sample', code: "import sortableListCss from '../../sortable-list.css?sample'; export const sources = {sortableListCss};", filename: inTheCheckout('src/pages/Demos/DragAndDrop/Recipe/steps/sources.ts')},
    {name: 'should accept a journey in camelCase', code: "test('x', () => {});", filename: inTheCheckout('e2e/dragSort.e2e.ts')},
    {name: 'should accept a script in camelCase', code: 'export const customMedia = {};', filename: inTheCheckout('scripts/customMedia.mjs')}
  ],
  invalid: [
    {name: 'should refuse a module in a dashed file', code: 'export const homeListing = {};', filename: inTheCheckout('src/pages/Home/home-listing.ts'), errors: 1},
    {name: 'should refuse a module in a PascalCase file', code: 'export const PageFocus = {};', filename: inTheCheckout('src/page/PageFocus.ts'), errors: 1},
    {name: 'should refuse an enum in a PascalCase file', code: 'export enum Paths {home = \'/\'}', filename: inTheCheckout('src/navigation/Paths.ts'), errors: 1},
    {name: 'should refuse a component in a camelCase file', code: 'export const HoldTheAloft: FC = () => null;', filename: inTheCheckout('src/pages/Demos/aloft.tsx'), errors: 1},
    {name: 'should refuse a dashed spec', code: "test('x', () => {});", filename: inTheCheckout('src/pages/Users/__tests__/row-menu.spec.tsx'), errors: 1},
    {name: 'should refuse a component exported by name in a camelCase file', code: 'const Header: FC = () => null; export {Header};', filename: inTheCheckout('src/page/header.tsx'), errors: 1},
    {name: 'should check a tab.tsx outside the pages the router opens', code: 'export const Tab: FC = () => null;', filename: inTheCheckout('src/components/Menu/tab.tsx'), errors: 1},
    {name: 'should refuse a component that imports a dashed sheet of its own', code: "import './probe-card.css'; export const ProbeCard: FC = () => null;", filename: inTheCheckout('src/pages/Home/ProbeCard.tsx'), errors: 1},
    {name: 'should refuse a dashed sheet imported through an alias', code: "import probeCss from '@pages/Home/probe-card.css?frame'; export const probe = {probeCss};", filename: inTheCheckout('src/pages/Home/probe.ts'), errors: 1},
    {name: 'should refuse a dashed sheet that shares a listed sheet\'s name in another directory', code: "import './chart-card.css'; export const Probe: FC = () => null;", filename: inTheCheckout('src/pages/Home/Probe.tsx'), errors: 1},
    {name: 'should refuse a dashed journey', code: "test('x', () => {});", filename: inTheCheckout('e2e/drag-sort.e2e.ts'), errors: 1},
    {name: 'should refuse a dashed script', code: 'export const pageLoading = {};', filename: inTheCheckout('scripts/page-loading.mjs'), errors: 1},
    {name: 'should refuse a dashed CommonJS script', code: 'module.exports = {frameCss: {}};', filename: inTheCheckout('scripts/frame-css.cjs'), errors: 1}
  ]
});
