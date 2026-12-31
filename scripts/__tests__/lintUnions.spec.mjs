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
    {name: 'should accept a choice made by caseOf', code: 'const at = unions.caseOf(move, {up: (): number => 1});'}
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
      code: 'const at = unions.caseOf(move, {up: ({by}): number => by, down: (): number => 0});'
    },
    {
      name: 'should accept someCaseOf\'s cases that each declare their answer',
      code: 'const at = unions.someCaseOf(move, {up: ({by}): number => by});'
    },
    {
      name: 'should accept a case written as a method that declares its answer',
      code: 'const at = unions.caseOf(move, {up(): number { return 1; }});'
    },
    {
      name: 'should accept a case named by a const that declares its answer',
      code: 'const one = (): number => 1;\nconst at = unions.caseOf(move, {up: one});'
    },
    {
      name: 'should accept a case named by a function that declares its answer',
      code: 'function one(): number { return 1; }\nconst at = unions.caseOf(move, {up: one});'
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
      code: 'const at = unions.caseOf(move, {up: ({by}) => by, down: (): number => 0});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a someCaseOf case whose answer is inferred',
      code: 'const at = unions.someCaseOf(move, {up: ({by}) => by});',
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
      code: 'const one = () => 1;\nconst at = unions.caseOf(move, {up: one});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose type is not a function\'s',
      code: 'const up: unknown = () => 1;\nconst at = unions.caseOf(move, {up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose function type gives its answer, which checks no misspelled field',
      code: 'const up: (move: Up) => number = ({by}) => by;\nconst at = unions.caseOf(move, {up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a const whose named type gives its answer, which checks no misspelled field',
      code: 'const up: Climb = ({by}) => by;\nconst at = unions.caseOf(move, {up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case named by a parameter of a function that declares its own answer',
      code: 'const at = (one: () => number): number => unions.caseOf(move, {up: one});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case that is not a function',
      code: 'const at = unions.caseOf(move, {up: steps.up});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse cases spread in from elsewhere',
      code: 'const at = unions.caseOf(move, {...steps});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse cases written outside the call',
      code: 'const at = unions.caseOf(move, steps);',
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
      code: 'import {unions as union} from \'@components/unions\';\nconst at = union.caseOf(move, {up: () => 1});',
      errors: [{messageId: 'undeclared'}]
    },
    {
      name: 'should refuse a case of matchOn called at once whose answer is inferred',
      code: 'const at = matchOn(sides)(side, {left: () => 1});',
      errors: [{messageId: 'undeclared'}]
    }
  ])
});

const creators = 'const change = actions.creatorsOf<Change>();';

tester.run('past-tense-events', unions.rules['past-tense-events'], {
  valid: ts([
    {name: 'should accept a creator named in the past tense', code: `${creators}\nconst typed = change('timeTyped');`},
    {name: 'should accept an irregular past form', code: `${creators}\nconst drawTaken = change('drawTaken');`},
    {
      name: 'should accept left beside a word that has one reading',
      code: `${creators}\nconst leftOpened = change('leftOpened');`
    },
    {name: 'should accept what did not happen', code: `${creators}\nconst notSeen = change('notSeen');`},
    {
      name: 'should accept cases named in the past tense',
      code: 'const reduce = reducers.from<State, Change>({opened: (): State => open, pageExited: (): State => shut});'
    },
    {
      name: 'should accept a state named for how something stands',
      code: 'const said = unions.caseOf(seat, {signingIn: (): string => \'Signing in\'});'
    },
    {name: 'should accept another function given a name', code: 'const change = pick();\nconst over = change(\'over\');'},
    {name: 'should pass over a creator given a number, which TypeScript refuses', code: `${creators}\nconst first = change(1);`},
    {name: 'should pass over a creator given null, which TypeScript refuses', code: `${creators}\nconst none = change(null);`},
    {
      name: 'should pass over a case named by a number, which TypeScript refuses',
      code: 'const reduce = reducers.from<State, Change>({0: (): State => open});'
    }
  ]),
  invalid: ts([
    {
      name: 'should refuse a creator that does not say something happened',
      code: `${creators}\nconst resigning = change('resigning');`,
      errors: [{messageId: 'notPast', data: {name: 'resigning'}}]
    },
    {
      name: 'should refuse left, which is also a side',
      code: `${creators}\nconst pageLeft = change('pageLeft');`,
      errors: [{messageId: 'readsTwoWays', data: {name: 'pageLeft', word: 'left'}}]
    },
    {
      name: 'should refuse let, which is also a present form',
      code: `${creators}\nconst letGo = change('letGo');`,
      errors: [{messageId: 'readsTwoWays', data: {name: 'letGo', word: 'let'}}]
    },
    {
      name: 'should refuse put, which is also a present form',
      code: `${creators}\nconst piecePut = change('piecePut');`,
      errors: [{messageId: 'readsTwoWays', data: {name: 'piecePut', word: 'put'}}]
    },
    {
      name: 'should refuse reread, which is also a present form',
      code: `${creators}\nconst reread = change('reread');`,
      errors: [{messageId: 'readsTwoWays', data: {name: 'reread', word: 'reread'}}]
    },
    {
      name: 'should refuse reset, which is also a present form',
      code: `${creators}\nconst formReset = change('formReset');`,
      errors: [{messageId: 'readsTwoWays', data: {name: 'formReset', word: 'reset'}}]
    },
    {
      name: 'should refuse one made where creatorsOf is called',
      code: "const over = actions.creatorsOf<Over>()('over');",
      errors: [{messageId: 'notPast', data: {name: 'over'}}]
    },
    {
      name: 'should refuse one made by actions imported under another name',
      code: "import {actions as made} from '@components/store';\nconst over = made.creatorsOf<Over>()('over');",
      errors: [{messageId: 'notPast', data: {name: 'over'}}]
    },
    {
      name: 'should refuse a case of reducers.from',
      code: 'const reduce = reducers.from<State, Change>({opened: (): State => open, leaves: (): State => shut});',
      errors: [{messageId: 'notPast', data: {name: 'leaves'}}]
    },
    {
      name: 'should refuse a case of reducers.fromSome',
      code: 'const reduce = reducers.fromSome<State, Change>({serverUnreachable: (): State => shut});',
      errors: [{messageId: 'notPast', data: {name: 'serverUnreachable'}}]
    },
    {
      name: 'should refuse a past form that is only part of a word',
      code: `${creators}\nconst input = change('inputOver');`,
      errors: [{messageId: 'notPast', data: {name: 'inputOver'}}]
    }
  ])
});
