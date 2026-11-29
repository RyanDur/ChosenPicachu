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
