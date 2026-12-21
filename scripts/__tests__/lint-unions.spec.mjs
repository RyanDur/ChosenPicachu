import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {unions} from '../lint/unions.mjs';

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript']}}
}});

const ts = cases => cases.map(item => ({...item, filename: 'probe.ts'}));

tester.run('no-switch', unions.rules['no-switch'], {
  valid: ts([
    {name: 'should accept a choice made by caseOf', code: 'const at = unions.caseOf(move, \'type\', {up: (): number => 1});'}
  ]),
  invalid: ts([{
    name: 'should refuse a switch',
    code: 'const at = (move: Move): number => {\n  switch (move.type) {\n    case \'up\': return 1;\n  }\n};',
    errors: [{messageId: 'switched'}]
  }])
});

tester.run('declared-answers', unions.rules['declared-answers'], {
  valid: ts([
    {
      name: 'should accept caseOf\'s cases that each declare their answer',
      code: 'const at = unions.caseOf(move, \'type\', {up: ({by}): number => by, down: (): number => 0});'
    },
    {
      name: 'should accept someCaseOf\'s cases that each declare their answer',
      code: 'const at = unions.someCaseOf(move, \'type\', {up: ({by}): number => by});'
    },
    {
      name: 'should accept a case written as a method that declares its answer',
      code: 'const at = unions.caseOf(move, \'type\', {up(): number { return 1; }});'
    },
    {
      name: 'should accept a case named by a const that declares its answer',
      code: 'const one = (): number => 1;\nconst at = unions.caseOf(move, \'type\', {up: one});'
    },
    {
      name: 'should accept a case named by a function that declares its answer',
      code: 'function one(): number { return 1; }\nconst at = unions.caseOf(move, \'type\', {up: one});'
    },
    {
      name: 'should accept cases of what matchOn built that each declare their answer',
      code: 'const matchSide = matchOn(sides);\nconst at = matchSide(side, {left: (): number => 1});'
    },
    {
      name: 'should accept cases of matchOn called at once that each declare their answer',
      code: 'const at = matchOn(sides)(side, {left: (): number => 1});'
    },
    {
      name: 'should accept a reducer\'s cases that each declare their answer',
      code: 'const reduce = reducers.from({up: (state, {by}): number => state + by});\n' +
        'const some = reducers.fromSome({up: (state, {by}): number => state + by});'
    },
    {
      name: 'should leave a call of something else alone',
      code: 'const at = choose(side, {left: () => 1});'
    }
  ]),
  invalid: ts([
    {
      name: 'should refuse a caseOf case whose answer is inferred',
      code: 'const at = unions.caseOf(move, \'type\', {up: ({by}) => by, down: (): number => 0});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a someCaseOf case whose answer is inferred',
      code: 'const at = unions.someCaseOf(move, \'type\', {up: ({by}) => by});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a reducer\'s case whose answer is inferred',
      code: 'const reduce = reducers.from({up: (state, {by}) => state + by});\n' +
        'const some = reducers.fromSome({up: (state, {by}) => state + by});',
      errors: [{messageId: 'undeclared'}, {messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose answer is inferred',
      code: 'const one = () => 1;\nconst at = unions.caseOf(move, \'type\', {up: one});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose type is not a function\'s',
      code: 'const up: unknown = () => 1;\nconst at = unions.caseOf(move, \'type\', {up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose function type gives its answer, which checks no misspelled field',
      code: 'const up: (move: Up) => number = ({by}) => by;\nconst at = unions.caseOf(move, \'type\', {up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose named type gives its answer, which checks no misspelled field',
      code: 'const up: Climb = ({by}) => by;\nconst at = unions.caseOf(move, \'type\', {up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a parameter of a function that declares its own answer',
      code: 'const at = (one: () => number): number => unions.caseOf(move, \'type\', {up: one});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case that is not a function',
      code: 'const at = unions.caseOf(move, \'type\', {up: steps.up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse cases spread in from elsewhere',
      code: 'const at = unions.caseOf(move, \'type\', {...steps});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse cases written outside the call',
      code: 'const at = unions.caseOf(move, \'type\', steps);',
      errors: [{messageId: 'elsewhere'}]
    },
    {
      name: 'should refuse a case of what matchOn built whose answer is inferred',
      code: 'const at = matchSide(side, {left: () => 1});\nconst matchSide = matchOn(sides);',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case of what a renamed matchOn built whose answer is inferred',
      code: 'import {matchOn as match} from \'@ryandur/sand\';\nconst matchSide = match(sides);\nconst at = matchSide(side, {left: () => 1});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case of what matchOn built, read from its module, whose answer is inferred',
      code: 'const at = sand.matchOn(sides)(side, {left: () => 1});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case of a renamed unions whose answer is inferred',
      code: 'import {unions as union} from \'@components/unions\';\nconst at = union.caseOf(move, \'type\', {up: () => 1});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case of matchOn called at once whose answer is inferred',
      code: 'const at = matchOn(sides)(side, {left: () => 1});',
      errors: [{messageId: 'undeclared'}]
    }
  ])
});
