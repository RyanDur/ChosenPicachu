import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {modules} from '../lint/modules.mjs';

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript']}}
}});

const ts = cases => cases.map(item => ({...item, filename: 'probe.ts'}));
const refused = [{messageId: 'json'}];

tester.run('no-json-import', modules.rules['no-json-import'], {
  valid: ts([
    {name: 'should accept an import of a .ts module', code: 'import {names} from \'./names\';'},
    {name: 'should accept a .json string that is not an import source', code: 'export const file = \'names.json\';'}
  ]),
  invalid: ts([
    {name: 'should refuse a default import', code: 'import names from \'./names.json\';', errors: refused},
    {name: 'should refuse a named import of the default', code: 'import {default as names} from \'./names.json\';', errors: refused},
    {name: 'should refuse a namespace import', code: 'import * as names from \'./names.json\';', errors: refused},
    {name: 'should refuse an export from', code: 'export {default} from \'./names.json\';', errors: refused},
    {name: 'should refuse an export of everything from', code: 'export * from \'./names.json\';', errors: refused},
    {name: 'should refuse a dynamic import', code: 'export const names = () => import(\'./names.json\');', errors: refused}
  ])
});
