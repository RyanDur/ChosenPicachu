import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {page} from '../lint/page.mjs';

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript']}}
}});

const ts = cases => cases.map(item => ({...item, filename: 'probe.ts'}));

tester.run('no-page-globals', page.rules['no-page-globals'], {
  valid: ts([
    {name: 'should accept a type member named window', code: 'type W = {window: string}; export const w: W = {window: \'1m\'};'},
    {name: 'should accept an interface member named document', code: 'interface D {document: number}'},
    {name: 'should accept a property read named window', code: 'export const label = (row: {window: string}) => row.window;'},
    {name: 'should accept a local binding of the same name', code: 'export const at = (document: string) => document.length;'},
    {name: 'should accept a computed read', code: 'export const c = (el: Record<string, unknown>, k: string) => el[k];'},
    {name: 'should accept a type member named ownerDocument', code: 'type O = {ownerDocument: string};'}
  ]),
  invalid: ts([
    {name: 'should refuse a read of the document', code: 'export const b = document.getElementById(\'banners\');', errors: [{messageId: 'reached', data: {name: 'document'}}]},
    {name: 'should refuse a read of the window', code: 'export const y = () => window.scrollY;', errors: [{messageId: 'reached', data: {name: 'window'}}]},
    {name: 'should refuse a walk to the page through ownerDocument', code: 'export const d = (el: Element) => el.ownerDocument;', errors: [{messageId: 'climbed', data: {name: 'ownerDocument'}}]},
    {name: 'should refuse ownerDocument read by a quoted name', code: "export const d = (el: Element) => el['ownerDocument'];", errors: [{messageId: 'climbed', data: {name: 'ownerDocument'}}]},
    {name: 'should refuse getRootNode taken apart by a quoted name', code: "export const r = (el: Element) => { const {'getRootNode': root} = el; return root; };", errors: [{messageId: 'climbed', data: {name: 'getRootNode'}}]},
    {name: 'should refuse ownerDocument taken apart from an element', code: 'export const d = (el: Element) => { const {ownerDocument} = el; return ownerDocument; };', errors: [{messageId: 'climbed', data: {name: 'ownerDocument'}}]},
    {name: 'should refuse getRootNode taken apart in a handler\'s parameters', code: 'export const r = ({currentTarget: {getRootNode}}: {currentTarget: Element}) => getRootNode;', errors: [{messageId: 'climbed', data: {name: 'getRootNode'}}]},
    {name: 'should refuse a walk to the page through getRootNode', code: 'export const r = (el: Element) => el.getRootNode();', errors: [{messageId: 'climbed', data: {name: 'getRootNode'}}]}
  ])
});

const readsTheClock = name => [{messageId: 'clock', data: {name}}];
const readsTimers = name => [{messageId: 'timer', data: {name}}];

tester.run('no-browser-clock', page.rules['no-browser-clock'], {
  valid: ts([
    {name: 'should accept the page\'s time', code: 'export const at = (time: {now: () => number}) => time.now();'},
    {name: 'should accept now taken apart from the page\'s time', code: 'export const n = () => { const {now} = usePageTime(); return now(); };'},
    {name: 'should accept the rest taken apart from an object', code: 'export const r = (parts: object) => { const {...rest} = parts; return rest; };'},
    {name: 'should accept a wait by the page\'s time', code: 'export const w = (time: PageTime) => time.after(1, () => undefined);'},
    {name: 'should accept a Date made from a moment', code: 'export const d = (moment: number) => new Date(moment);'},
    {name: 'should accept a Date read from text', code: 'export const d = (text: string) => Date.parse(text);'},
    {name: 'should accept a wait for a paint', code: 'export const p = (page: Page) => page.requestAnimationFrame(() => undefined);'},
    {name: 'should accept a clock\'s name in a sample\'s text', code: 'export const sample = \'setTimeout(run, Date.now())\';'},
    {name: 'should accept a type member named setTimeout', code: 'type P = {setTimeout: string};'},
    {name: 'should accept a local binding named setTimeout', code: 'export const w = (setTimeout: () => void) => setTimeout();'}
  ]),
  invalid: ts([
    {name: 'should refuse Date.now', code: 'export const n = () => Date.now();', errors: readsTheClock('Date.now')},
    {name: 'should refuse Date.now handed on', code: 'export const now = Date.now;', errors: readsTheClock('Date.now')},
    {name: 'should refuse Date.now read by a quoted name', code: 'export const n = () => Date[\'now\']();', errors: readsTheClock('Date.now')},
    {name: 'should refuse now taken apart from Date', code: 'export const n = () => { const {now} = Date; return now; };', errors: readsTheClock('Date.now')},
    {name: 'should refuse a page\'s Date.now', code: 'export const n = (page: Page) => page.Date.now();', errors: readsTheClock('Date.now')},
    {name: 'should refuse now taken apart from performance', code: 'export const n = () => { const {now} = performance; return now; };', errors: readsTheClock('performance.now')},
    {name: 'should refuse now taken apart from a page\'s Date', code: 'export const n = (page: Page) => { const {now} = page.Date; return now; };', errors: readsTheClock('Date.now')},
    {name: 'should refuse a page\'s Date of this moment', code: 'export const d = (page: Page) => new page.Date();', errors: readsTheClock('new Date()')},
    {name: 'should refuse a page\'s Date called for its text', code: 'export const d = (page: Page) => page.Date();', errors: readsTheClock('Date()')},
    {name: 'should refuse a Date of this moment', code: 'export const d = () => new Date();', errors: readsTheClock('new Date()')},
    {name: 'should refuse a Date of this moment with no parentheses', code: 'export const d = () => new Date;', errors: readsTheClock('new Date()')},
    {name: 'should refuse Date called for its text', code: 'export const d = () => Date();', errors: readsTheClock('Date()')},
    {name: 'should refuse performance.now', code: 'export const n = () => performance.now();', errors: readsTheClock('performance.now')},
    {name: 'should refuse a page\'s performance.now', code: 'export const n = (page: Page) => page.performance.now();', errors: readsTheClock('performance.now')},
    {name: 'should refuse setTimeout', code: 'export const w = () => setTimeout(run);', errors: readsTimers('setTimeout')},
    {name: 'should refuse a page\'s setTimeout', code: 'export const w = (page: Page) => page.setTimeout(run);', errors: readsTimers('setTimeout')},
    {name: 'should refuse setInterval', code: 'export const w = () => setInterval(run);', errors: readsTimers('setInterval')},
    {name: 'should refuse a page\'s setInterval', code: 'export const w = (page: Page) => page.setInterval(run);', errors: readsTimers('setInterval')},
    {name: 'should refuse clearTimeout', code: 'export const w = () => clearTimeout(run);', errors: readsTimers('clearTimeout')},
    {name: 'should refuse a page\'s clearTimeout', code: 'export const w = (page: Page) => page.clearTimeout(run);', errors: readsTimers('clearTimeout')},
    {name: 'should refuse clearInterval', code: 'export const w = () => clearInterval(run);', errors: readsTimers('clearInterval')},
    {name: 'should refuse a page\'s clearInterval', code: 'export const w = (page: Page) => page.clearInterval(run);', errors: readsTimers('clearInterval')},
    {name: 'should refuse a page\'s setTimeout read by a quoted name', code: 'export const w = (page: Page) => page[\'setTimeout\'](run);', errors: readsTimers('setTimeout')},
    {name: 'should refuse setTimeout handed on', code: 'export const waits = {after: setTimeout};', errors: readsTimers('setTimeout')},
    {name: 'should refuse setTimeout taken apart from a page', code: 'export const w = ({setTimeout: waits}: Page) => waits(run);', errors: readsTimers('setTimeout')}
  ])
});
