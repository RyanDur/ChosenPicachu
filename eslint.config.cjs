const stylistic = require('@stylistic/eslint-plugin');
const parser = require('@babel/eslint-parser');
const testingLibrary = require('eslint-plugin-testing-library');
const playwright = require('eslint-plugin-playwright');
const {classes} = require('./scripts/lint/classes/index.mjs');
const {structure} = require('./scripts/lint/structure/index.mjs');
const {bareInlineCode} = require('./scripts/lint/bareInlineCode.mjs');
const {wrap} = require('./scripts/lint/wrap.mjs');
const {page} = require('./scripts/lint/page.mjs');
const {modules} = require('./scripts/lint/modules.mjs');
const {components} = require('./scripts/lint/components/index.mjs');
const {prose} = require('./scripts/lint/prose/index.mjs');
const {elements} = require('./scripts/lint/elements/index.mjs');
const {tests} = require('./scripts/lint/tests/index.mjs');
const {unions} = require('./scripts/lint/unions.mjs');

const lookMessage = 'a journey tests what a reader does and meets (.claude/rules/journeys.md), and a computed style is a look, which the lead measures (.claude/rules/tests.md); e2e/looks reads looks';
const readByLocators = 'a journey reads the page through locators and web-first assertions, as Playwright’s best practices ask; what only the browser draws is the lead’s hand check (.claude/rules/journeys.md)';
const looksRefused = ['getComputedStyle', 'computedStyleMap', 'toHaveCSS']
  .map(property => ({property, message: lookMessage}));
const readsWithReason = [
  'e2e/__test_support/secondWindow.ts', 'e2e/__test_support/dragReadings.ts', 'e2e/__test_support/nudgeToDragover.ts',
  'e2e/__test_support/liftedItem.ts',
  'e2e/__test_support/focusRing.ts',
  'e2e/__test_support/frameDocument.ts',
  'e2e/__test_support/hydration.ts',
  'e2e/__test_support/tabKey.ts',
  'e2e/__test_support/paintWait.ts',
  'e2e/__test_support/documentScroll.ts',
  'e2e/__test_support/sortableList.ts',
  'e2e/__test_support/isUncovered.ts'
];

const shape = {
  '@stylistic/indent': ['error', 2, {SwitchCase: 1}],
  '@stylistic/quotes': ['error', 'single', {avoidEscape: true}],
  '@stylistic/jsx-quotes': ['error', 'prefer-double'],
  '@stylistic/semi': ['error', 'always'],
  '@stylistic/comma-dangle': ['error', {arrays: 'never', objects: 'never', imports: 'never', exports: 'never', functions: 'never', enums: 'never', tuples: 'never', generics: 'ignore'}],
  '@stylistic/object-curly-spacing': ['error', 'never'],
  '@stylistic/array-bracket-spacing': ['error', 'never'],
  '@stylistic/arrow-parens': ['error', 'as-needed'],
  '@stylistic/arrow-spacing': 'error',
  '@stylistic/brace-style': ['error', '1tbs', {allowSingleLine: true}],
  '@stylistic/comma-spacing': 'error',
  '@stylistic/key-spacing': 'error',
  '@stylistic/keyword-spacing': 'error',
  '@stylistic/space-infix-ops': 'error',
  '@stylistic/space-before-blocks': 'error',
  '@stylistic/space-before-function-paren': ['error', {anonymous: 'always', named: 'never', asyncArrow: 'always'}],
  '@stylistic/no-trailing-spaces': 'error',
  '@stylistic/no-multiple-empty-lines': ['error', {max: 1, maxEOF: 0}],
  '@stylistic/eol-last': 'error',
  '@stylistic/member-delimiter-style': 'error',
  '@stylistic/type-annotation-spacing': 'error',
  '@stylistic/jsx-curly-spacing': ['error', {when: 'never'}],
  '@stylistic/jsx-equals-spacing': ['error', 'never'],
  '@stylistic/jsx-tag-spacing': ['error', {beforeSelfClosing: 'never', beforeClosing: 'never'}],
  'wrap/needless-wrap': 'error',
  '@stylistic/max-len': ['error', {
    code: 120, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreRegExpLiterals: true
  }]
};

const comparedToUndefined = {
  selector: 'BinaryExpression:matches([left.type="Identifier"][left.name="undefined"], [right.type="Identifier"][right.name="undefined"], [left.raw="null"], [right.raw="null"])',
  message: 'Say presence with has, empty, is, not or maybe from sand, never a comparison to null or undefined.'
};

const inlineAction = {
  selector: 'CallExpression:matches([callee.name="dispatch"], [callee.property.name="dispatch"]) > ObjectExpression.arguments',
  message: 'Dispatch what an action creator returns, as Feedback and UserInformation do, never an object written here.'
};

const childrenInProps = {
  selector: 'TSPropertySignature[key.name="children"]',
  message: 'Take children through PropsWithChildren<Props>, never as a key of the props type.'
};

const presence = {'no-restricted-syntax': ['error', comparedToUndefined, inlineAction, childrenInProps]};
const classRefusal = {
  selector: ':matches(ClassDeclaration, ClassExpression)',
  message: 'Write a module, an object of behaviors, never a class.'
};
const typeTests = {
  name: 'vitest',
  importNames: ['expectTypeOf', 'assertType'],
  message: 'A spec pins what a reader does or meets; the types are tsc\'s to hold.'
};
const handMadeEvents = {
  regex: '^@testing-library/(react|dom)(/.*)?$',
  importNames: ['fireEvent', 'createEvent'],
  message: 'No fireEvent (scripts/review/tests.md): a press, a drag or a key goes through userEvent in the page object, ' +
    'and an event only the browser sends is a journey\'s.'
};
const manualAct = {
  regex: '^(@testing-library/(react|dom)(/.*)?|react)$',
  importNames: ['act'],
  message: 'No act (scripts/review/tests.md): Testing Library\'s own calls wrap the updates they cause. Act through ' +
    'userEvent, and wait for what comes later with findBy or waitFor.'
};
const screenRefusal = {
  regex: '^@testing-library/(react|dom)(/.*)?$',
  importNames: ['screen', 'within'],
  message: 'A spec asks through its owner\'s page object in __test_support (scripts/review/tests.md), and the page object ' +
    'asks the screen.'
};
const handsOfItsOwn = {
  name: '@testing-library/user-event',
  message: 'A spec acts through its owner\'s page object in __test_support (scripts/review/tests.md), and the page object ' +
    'has the hands.'
};
const supportImports = {
  'no-restricted-imports': ['error', {paths: [typeTests], patterns: [handMadeEvents, manualAct]}]
};
const specImports = {
  'no-restricted-imports': ['error', {
    paths: [typeTests, handsOfItsOwn], patterns: [handMadeEvents, manualAct, screenRefusal]
  }]
};
const markup = {'no-restricted-syntax': ['error', comparedToUndefined, bareInlineCode, inlineAction, childrenInProps]};
const modulesOnly = {
  presence: {'no-restricted-syntax': [...presence['no-restricted-syntax'], classRefusal]},
  markup: {'no-restricted-syntax': [...markup['no-restricted-syntax'], classRefusal]}
};
const objectKey = 'ObjectExpression > Property > .key';
const handMade = name => ({
  selector: `:matches(Identifier[name="${name}"], Literal[value="${name}"]):not(${objectKey})`,
  message: `No ${name} (scripts/review/tests.md): an event only the browser sends is a journey's.`
});
// No browser hands a page's control to its service worker late unless the worker's script is held, so this stand-in
// container sends its own controllerchange.
const lateController = 'src/components/roster/__test_support/workersContainer.ts';
const specSyntax = sends => ({
  presence: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], ...sends.map(handMade)]},
  markup: {'no-restricted-syntax': [...modulesOnly.markup['no-restricted-syntax'], ...sends.map(handMade)]}
});

const promiseRefusal = {
  selector: ':matches(AwaitExpression, NewExpression[callee.name="Promise"], CallExpression[callee.property.name="then"], ' +
    ':function[async=true], :function > TSTypeAnnotation > TSTypeReference[typeName.name=/^Promise(Like)?$/], ' +
    ':function > TSTypeAnnotation > TSUnionType > TSTypeReference[typeName.name=/^Promise(Like)?$/])',
  message: 'No bare promise in src: wrap what the platform hands over in asyncResult, or drop it with void.'
};
const promiseFree = {
  presence: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], promiseRefusal]},
  markup: {'no-restricted-syntax': [...modulesOnly.markup['no-restricted-syntax'], promiseRefusal]}
};
const frameworkShapedFiles = ['src/routes.ts', 'src/entry.server.tsx'];
const noMutation = 'No mutation in src (.claude/rules/modules.md): build a new value, or keep state between events in a store from ' +
  '@components/store';
const platformFields = 'textContent|value|defaultValue|checked|open|hidden|tabIndex|className|current|' +
  'effectAllowed|dropEffect|scrollRestoration';
const dateSetters = ['FullYear', 'Month', 'Date', 'Hours', 'Minutes', 'Seconds', 'Milliseconds']
  .flatMap(part => [`set${part}`, `setUTC${part}`]).concat('setTime').join('|');
const mutators = `push|pop|shift|unshift|splice|sort|reverse|fill|copyWithin|set|delete|add|clear|append|${dateSetters}`;
const freshArray = 'map|filter|flatMap|flat|slice|concat|split|keys|values|entries|from';
const orderedCopyExemption = ':not([callee.property.name=/^(sort|reverse)$/]:matches([callee.object.type="ArrayExpression"], ' +
  `[callee.object.type="CallExpression"][callee.object.callee.property.name=/^(${freshArray})$/]))`;
// http's delete is HTTP's DELETE.
const newValueCallExemptions = ':not([callee.object.name="http"][callee.property.name="delete"])' +
  ':not([callee.object.name="usersApi"][callee.property.name=/^(add|delete)$/])' +
  ':not([callee.object.name="tally"][callee.property.name="add"])';
const mutation = [
  {selector: 'VariableDeclaration[kind!="const"]', message: `${noMutation}; name each value with const.`},
  {selector: 'AssignmentExpression:not([left.type="MemberExpression"]), UpdateExpression', message: `${noMutation}.`},
  {
    selector: ':matches(ForOfStatement, ForInStatement)[left.type!="VariableDeclaration"]',
    message: `${noMutation}; declare the loop's value with const.`
  },
  {
    selector: 'CallExpression[callee.property.name=/^(call|apply)$/][callee.object.object.property.name="prototype"]' +
      `[callee.object.property.name=/^(${mutators})$/]`,
    message: `${noMutation}.`
  },
  {selector: 'UnaryExpression[operator="delete"]', message: `${noMutation}; leave the name out of a new object.`},
  {
    selector: 'AssignmentExpression[left.type="MemberExpression"]' +
      `:not([left.computed=false][left.property.name=/^(${platformFields})$/])` +
      ':not([left.computed=false][left.object.property.name="dataset"])',
    message: `${noMutation}. Only a field named in platformFields, or a dataset entry written by name, passes.`
  },
  {
    selector: 'CallExpression' +
      `:matches([callee.property.name=/^(${mutators})$/], [callee.property.value=/^(${mutators})$/])` +
      ':not([callee.object.property.name="classList"])' + orderedCopyExemption + newValueCallExemptions,
    message: `${noMutation}: map, filter, concat, [...list].sort() for a sorted copy, or a Map or URLSearchParams ` +
      'built from entries.'
  },
  {
    selector: 'CallExpression[callee.object.name="Object"][callee.property.name="assign"]' +
      ':not([arguments.0.type="ObjectExpression"])',
    message: `${noMutation}; spread into a new object.`
  },
  {
    selector: 'CallExpression[callee.object.name="Object"]' +
      '[callee.property.name=/^(defineProperty|defineProperties|setPrototypeOf)$/], ' +
      'CallExpression[callee.object.name="Reflect"]' +
      '[callee.property.name=/^(set|deleteProperty|defineProperty|setPrototypeOf)$/]',
    message: `${noMutation}; spread into a new object.`
  }
];
const mutationFree = {
  presence: {'no-restricted-syntax': [...promiseFree.presence['no-restricted-syntax'], ...mutation]},
  markup: {'no-restricted-syntax': [...promiseFree.markup['no-restricted-syntax'], ...mutation]},
  framework: {
    presence: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], ...mutation]},
    markup: {'no-restricted-syntax': [...modulesOnly.markup['no-restricted-syntax'], ...mutation]}
  }
};
const specs = Object.fromEntries([
  'await-async-events', 'await-async-queries', 'await-async-utils', 'no-await-sync-events', 'no-await-sync-queries',
  'no-container', 'no-debugging-utils', 'no-dom-import', 'no-global-regexp-flag-in-query', 'no-manual-cleanup',
  'no-promise-in-fire-event', 'no-test-id-queries', 'no-unnecessary-act', 'no-wait-for-multiple-assertions',
  'no-wait-for-side-effects', 'no-wait-for-snapshot', 'prefer-find-by', 'prefer-presence-queries',
  'prefer-query-by-disappearance', 'render-result-naming-convention'
].map(rule => [`testing-library/${rule}`, 'error']));

const journeys = Object.fromEntries([
  'missing-playwright-await', 'no-commented-out-tests', 'no-duplicate-hooks', 'no-element-handle', 'no-eval',
  'no-focused-test', 'no-networkidle', 'no-page-pause', 'no-raw-locators', 'no-standalone-expect', 'no-unsafe-references',
  'no-unused-locators', 'no-useless-await', 'no-useless-not', 'no-wait-for-navigation', 'no-wait-for-selector',
  'no-wait-for-timeout', 'prefer-native-locators', 'prefer-web-first-assertions', 'require-annotation-reason',
  'valid-describe-callback', 'valid-expect', 'valid-expect-in-promise'
].map(rule => [`playwright/${rule}`, 'error']));

const vanilla = ['src/pages/Demos/Tables/frame/vanilla/**',
  'src/pages/Demos/Accordions/measuredHeightPart/plainFoldScript.ts',
  'src/pages/Demos/Tables/builds/StillTable/vanilla/**', 'src/pages/Demos/Tables/builds/LiveTable/vanilla/**',
  'src/pages/Demos/Tables/builds/ArrangedColumnsTable/vanilla/**',
  'src/pages/Demos/Tables/builds/ArrangedRowsTable/vanilla/**',
  'src/pages/Demos/Tables/builds/OrderedRowsTable/vanilla/**',
  'src/pages/Demos/Tables/builds/WidenedColumnsTable/vanilla/**'];

const refsWithReason = [
  // reason (2): reads the height its panel stands at, which no event gives
  'src/pages/Demos/Accordions/measuredHeightPart/MeasuredPanel/MeasuredPanel.tsx',
  // reasons (1) and (4): its sample calls show(), so its page does too, and it closes the dialog when the page
  // removes it
  'src/pages/Demos/ZIndex/modalDialogPart/ModalDialogExhibit/ModalDialogExhibit.tsx',
  // reason (2): as the move shown changes, the list measures where it, its head and that move's row are; no event
  // hands them over when a game opens at a move or plays through its moves
  'src/pages/Games/Chess/ChessGame/MovesCard/MoveList/useMoveListRefs.ts'
];

const specsAndTheirSupport = ['**/__tests__/**', '**/__test_support/**'];

const stateWithReason = [
  // holds its button, handed over by a callback ref, to let go of a pointer the button has lost
  'src/components/DragSortableTable/ResizeHandle/ResizeHandle.tsx',
  // holds its popover, handed over by a callback ref
  'src/components/useApproachPopover.ts',
  // the Tables tab shows this hook as the reader would first write it, before it teaches a reducer
  'src/pages/Demos/Tables/builds/StillTable/StillTableBuild/useMarketSnapshot.ts',
  // the element reports whether its image loaded or failed
  'src/pages/Gallery/Image/Image.tsx',
  // unfinished typing: while the field is empty the player is between one amount and the next, and the clock already
  // has one
  'src/pages/Games/Chess/newGame/NewGame/ClockChoice/AmountField.tsx',
  // the element reports which move last held the focus
  'src/pages/Games/Chess/ChessGame/MovesCard/MoveList/MoveList.tsx',
  // the element reports whether it holds the focus
  'src/pages/Games/Chess/keyboardFocus/useHeldFocus.ts',
  // holds the heading, region or answer that takes the focus, handed over by a callback ref
  'src/pages/Games/Chess/keyboardFocus/useFocusPlace.ts'
];

const dressedWithReason = [
  // evens out a browser difference: Safari's plain Tab skips a button with no tabindex written
  'src/pages/Demos/DemoButton.tsx',
  // knows where MDN's pages are, so a caller names only the page's path
  'src/components/MdnLink.tsx',
  // a scroller the keyboard reaches and scrolls, named by its caption
  'src/pages/Record/moments/PeriodSample.tsx',
  // a drawing used twice, whose points no class can share
  'src/pages/Demos/tutorial/drawing/Chevron.tsx',
  // a drawing used twice, whose points no class can share
  'src/pages/Home/plates/motions/TurnHead.tsx'
];

const longWithReason = [
  // the list of works the Record cites
  'src/pages/Record/Bibliography.tsx',
  // a tutorial part's prose and its listings
  'src/pages/Demos/Accordions/measuredHeightPart/MeasuredHeightPart.tsx',
  // a tutorial part's prose and its listings
  'src/pages/Demos/Accordions/rememberedFoldPart/RememberedFoldPart.tsx',
  // a tutorial part's prose and its listings
  'src/pages/Demos/Charts/chartDrawingPart/ChartDrawingPart.tsx',
  // the pie's listing, with a note on each piece
  'src/pages/Demos/Charts/chartDrawingPart/DrawnPie/DrawnPie.tsx',
  // the live charts' listing, with a note on each piece
  'src/pages/Demos/Charts/tradeBucketsPart/LiveBuckets/BucketsListing.tsx',
  // the lines of the reorder listing, in both timings
  'src/pages/Demos/DragAndDrop/reorderTimingPart/ReorderTimingExhibit.tsx'
];

const runnerStorage = ['localStorage', 'sessionStorage'].map(name => ({
  name,
  message: `No ${name} of the runner's window in a spec: every spec would share it. Build a page with freshBrowser from ` +
    '@__test_support/freshBrowser and pass it to TestApp.'
}));
const runnerAddress = ['location', 'history'].map(name => ({
  name,
  message: `No ${name} of the runner's window in a spec: the app is never at that address. Read appAddress, or build a page ` +
    'with freshBrowser from @__test_support/freshBrowser.'
}));
const runnerGlobals = [...runnerStorage, ...runnerAddress];
const typeTestsNeedingNoImport = typeTests.importNames.map(name => ({name, message: typeTests.message}));
const specGlobalRules = {
  'no-restricted-globals': ['error', ...runnerGlobals, ...typeTestsNeedingNoImport],
  'no-restricted-properties': ['error', ...['window', 'globalThis', 'self'].flatMap(object =>
    runnerGlobals.map(({name, message}) => ({object, property: name, message}))),
  ...runnerAddress.filter(({name}) => name === 'location')
    .map(({name, message}) => ({object: 'document', property: name, message}))]
};

const refsRestricted = {
  name: 'react',
  importNames: ['useRef', 'createRef', 'forwardRef'],
  message: 'a ref holds a dialog shown as a modal, reads an element\'s details nothing else gives, shows or hides a popover that no attribute opens in every browser, or shows a dialog that is not modal by show() where a tutorial\'s sample calls it; list the file in refsWithReason. An element an event hands over, its currentTarget, needs no ref'
};

const carriedLinks = ['src/navigation/carriedLink/CarriedLink.tsx', 'src/navigation/carriedLink/CarriedNavLink.tsx'];

const linksRestricted = {
  name: 'react-router',
  importNames: ['Link', 'NavLink'],
  message: 'a link keeps the reader\'s address: use CarriedLink or CarriedNavLink from @navigation/carriedLink'
};

const classLookupsWithReason = [
  // the plain fold's script is the old way the Accordions tab lists, and the old way finds by class
  'src/pages/Demos/Accordions/measuredHeightPart/plainFoldScript.ts'
];

const lookupsWithReason = [
  // a link's #fragment names an element of any page, which no handler, state or ref of ours holds
  'src/navigation/arrival/arrival.ts',
  // a popover opened before hydration fired its toggle before React could hear it, and the platform marks an open
  // popover with no attribute, so whoever holds one asks it whether it is open
  'src/page/popoverClosing/popovers.ts',
  // the measured fold is an old way the Accordions tab shows, measuring the text its panel holds, and the page shows
  // the file whole
  'src/pages/Demos/Accordions/measuredHeightPart/MeasuredPanel/MeasuredPanel.tsx',
  // a send writes the page and size it sent back into the fields the reader typed in (a page past the end clamped, an
  // empty size filled)
  'src/pages/Gallery/settings/PageControl/PageControl.tsx',
  // an arrow key moves the focus between number cells, and no attribute moves the focus to a cell; the walk stays
  // inside the table the key was pressed in
  'src/pages/Demos/Tables/pressedNumber/numberCells.ts',
  // a send from the settings that moves the page writes it into the Page field the reader may have typed in, reached
  // through the popover's fieldset, since the rows share no form (the lead, 2026-12-26, on #1109)
  'src/pages/Gallery/settings/GallerySettings/GallerySettingsPopover/GallerySettingsPopover.tsx'
];

const oldWayExhibits = [
  'src/pages/Demos/Accordions/rememberedFoldPart/ExclusiveAccordion.tsx',
  'src/pages/Demos/Accordions/rememberedFoldPart/InclusiveAccordion.tsx'
];

module.exports = [
  {
    ignores: ['dist/**', 'build/**', 'build-ssr/**', 'node_modules/**', 'coverage/**', 'playwright-report/**',
      'test-results/**', '.lighthouseci/**']
  },
  {
    files: ['**/*.{js,mjs,cjs,ts}'],
    languageOptions: {
      parser,
      parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript']}},
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    plugins: {'@stylistic': stylistic, wrap},
    rules: {...shape, ...presence}
  },
  {
    files: ['**/*.tsx'],
    languageOptions: {
      parser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}
      },
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    plugins: {'@stylistic': stylistic, wrap, prose},
    rules: {...shape, ...markup, 'prose/breaks-between-words': 'error', 'prose/within-the-limit': 'error'}
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    ignores: ['**/*.d.ts', 'scripts/lint/prose/americanSpelling.mjs'],
    plugins: {prose},
    rules: {'prose/american-spelling': 'error'}
  },
  {
    files: ['src/**/*.ts', 'scripts/**/*.{js,mjs,cjs}', 'e2e/**/*.ts'],
    rules: modulesOnly.presence
  },
  {
    files: ['src/**/*.tsx'],
    rules: modulesOnly.markup
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts', ...frameworkShapedFiles],
    rules: promiseFree.presence
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**', ...frameworkShapedFiles],
    rules: promiseFree.markup
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts', ...frameworkShapedFiles],
    rules: mutationFree.presence
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**', ...frameworkShapedFiles],
    rules: mutationFree.markup
  },
  {
    files: frameworkShapedFiles.filter(file => file.endsWith('.ts')),
    rules: mutationFree.framework.presence
  },
  {
    files: frameworkShapedFiles.filter(file => file.endsWith('.tsx')),
    rules: mutationFree.framework.markup
  },
  {
    files: ['src/components/market/plainTypeScript/plainHistory.ts'],
    rules: {
      'no-restricted-syntax': mutationFree.presence['no-restricted-syntax']
        .filter(rule => rule !== comparedToUndefined && rule !== promiseRefusal)
    }
  },
  {
    files: ['src/**/*.tsx'],
    plugins: {components},
    rules: {'components/rendered-as-jsx': 'error', 'components/named-where-written': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**'],
    rules: {'components/no-forwarded-props': 'error', 'components/context-through-a-hook': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**', ...dressedWithReason],
    rules: {'components/no-dressed-element': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}', 'src/**/*.html/*.htmlclasses'],
    plugins: {classes},
    rules: {
      'classes/class-defined': 'error', 'classes/own-class-first': 'error', 'classes/no-list-held': 'error',
      'classes/record-named-look': 'error'
    }
  },
  {
    files: ['src/**/*.html'],
    plugins: {classes},
    processor: 'classes/html'
  },
  {
    files: ['src/**/__tests__/**/*.{ts,tsx}', 'src/**/__test_support/**/*.{ts,tsx}'],
    plugins: {'testing-library': testingLibrary},
    rules: {...specs, ...supportImports}
  },
  {
    files: ['src/**/__tests__/**/*.{ts,tsx}'],
    rules: specImports
  },
  {
    files: ['src/**/__tests__/**/*.ts', 'src/**/__test_support/**/*.ts'],
    ignores: [lateController],
    rules: specSyntax(['dispatchEvent', 'postMessage']).presence
  },
  {
    files: ['src/**/__tests__/**/*.tsx', 'src/**/__test_support/**/*.tsx'],
    rules: specSyntax(['dispatchEvent', 'postMessage']).markup
  },
  {
    files: [lateController],
    rules: specSyntax(['postMessage']).presence
  },
  {
    files: ['src/**/__tests__/**/*.{ts,tsx}', 'src/**/__test_support/**/*.{ts,tsx}'],
    rules: specGlobalRules
  },
  {
    files: ['src/**/__test_support/**/*.{ts,tsx}'],
    plugins: {'testing-library': testingLibrary},
    rules: {'testing-library/prefer-screen-queries': 'error'}
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**'],
    plugins: {playwright},
    rules: {
      ...journeys,
      'no-restricted-globals': ['error', {name: 'getComputedStyle', message: lookMessage}],
      'no-restricted-properties': ['error', ...looksRefused]
    }
  },
  {
    files: ['e2e/__test_support/liftedItem.ts'],
    rules: {'no-restricted-globals': 'off'}
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**', ...readsWithReason],
    rules: {
      'no-restricted-properties': ['error', ...looksRefused,
        ...['evaluate', 'evaluateAll', 'evaluateHandle', 'waitForFunction', '$eval', '$$eval']
          .map(property => ({property, message: readByLocators}))]
    }
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**'],
    rules: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], {
      selector: "CallExpression[callee.property.name='toHaveAttribute'][arguments.0.value='href']"
        + ':not([arguments.1.value=/^https:\\/\\/(?!ryandur\\.github\\.io\\/chosenpicachu(\\/|$))/i])',
      message: 'a link within the site is followed and checked by where the reader lands; only a link off the site is checked by its address'
    }]}
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**', 'e2e/__test_support/journey.ts'],
    rules: {'no-restricted-imports': ['error', {paths: [{
      name: '@playwright/test',
      importNames: ['test'],
      message: 'a journey takes test from e2e/__test_support/journey.ts, which fails it on any page error'
    }]}]}
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    rules: {complexity: ['error', 8]}
  },
  {
    files: ['{src,scripts,backend}/**/*.{js,mjs,cjs,ts,tsx}'],
    ignores: [...specsAndTheirSupport, 'src/pages/Practice/*/*Practice.tsx', ...longWithReason],
    rules: {'max-lines': ['error', 200]}
  },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    ignores: ['**/*.d.ts'],
    rules: {'no-restricted-exports': ['error', {
      restrictDefaultExports: {direct: true, named: true, defaultFrom: true, namedFrom: true, namespaceFrom: true}
    }]}
  },
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts'],
    ignores: ['e2e/__test_support/devices.ts', 'e2e/__test_support/patience.ts'],
    plugins: {modules},
    rules: {'modules/no-json-import': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}', 'backend/**/*.ts', 'e2e/**/*.ts'],
    ignores: ['src/components/dates/**'],
    plugins: {modules},
    rules: {'modules/dates-from-one-folder': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**', 'src/entry.client.tsx', 'src/hydrateSite.tsx',
      'src/transport/environment.ts', ...vanilla],
    plugins: {page},
    rules: {'page/no-page-globals': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**', 'src/page/pageTime/browserClock.ts'],
    plugins: {page},
    rules: {'page/no-browser-clock': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**'],
    rules: {'no-restricted-properties': ['error',
      {property: 'startViewTransition', message: 'motion is the style sheet\'s alone'},
      {property: 'animate', message: 'motion is the style sheet\'s alone'},
      {property: 'randomUUID', message: 'A page without https has no randomUUID: make an id with ids.fresh from @components.'}
    ]}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...specsAndTheirSupport, ...refsWithReason, ...carriedLinks],
    rules: {'no-restricted-imports': ['error', {paths: [refsRestricted, linksRestricted]}]}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...specsAndTheirSupport, ...stateWithReason],
    plugins: {components},
    rules: {'components/state-in-a-reducer': 'error'}
  },
  {
    files: refsWithReason,
    rules: {'no-restricted-imports': ['error', {paths: [linksRestricted]}]}
  },
  {
    files: carriedLinks,
    rules: {'no-restricted-imports': ['error', {paths: [refsRestricted]}]}
  },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    plugins: {tests},
    rules: {'tests/no-double-of-ours': 'error', 'tests/parameterized-for-drift': 'error'}
  },
  {
    files: ['e2e/**/*.ts'],
    plugins: {tests},
    rules: {'tests/devices-are-projects': 'error', 'tests/tags-name-a-run': 'error'}
  },
  {
    files: ['e2e/**/*.e2e.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**'],
    plugins: {tests},
    rules: {'tests/through-page-objects': 'error'}
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**'],
    plugins: {tests},
    rules: {'tests/no-skips': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    plugins: {elements},
    rules: {
      'elements/fieldset-opens-with-its-legend': 'error',
      'elements/no-footer-in-a-dialog': 'error'
    }
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/components/Modal/ModalOpener.tsx'],
    plugins: {elements},
    rules: {'elements/opens-through-modal-opener': 'error'}
  },
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    plugins: {elements},
    rules: {'elements/popover-closes-with-history': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...specsAndTheirSupport, ...classLookupsWithReason],
    plugins: {elements},
    rules: {'elements/no-class-lookups': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...specsAndTheirSupport, ...vanilla, ...lookupsWithReason],
    plugins: {elements},
    rules: {'elements/no-lookups-in-react': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    ignores: oldWayExhibits,
    plugins: {elements},
    rules: {'elements/no-div': 'error', 'elements/step-opens-with-its-heading': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {unions},
    rules: {'unions/declared-answers': 'error', 'unions/no-switch': 'error', 'unions/past-tense-events': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts'],
    plugins: {structure},
    rules: {
      'structure/one-export': 'error',
      'structure/index-top-level': 'error',
      'structure/by-feature': 'error',
      'structure/directory-earned': 'error'
    }
  },
  {
    files: ['{src,backend}/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts'],
    plugins: {structure},
    rules: {'structure/through-index': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    plugins: {structure},
    rules: {'structure/component-name': 'error'}
  },
  {
    files: ['{src,e2e,scripts,backend}/**/*.{ts,tsx,js,mjs,cjs}', '*.{ts,js,mjs,cjs}'],
    plugins: {structure},
    rules: {
      'structure/file-name-case': 'error',
      'structure/noun-name': 'error',
      'structure/no-page-in-a-component': 'error',
      'structure/no-file-ending': 'error',
      'structure/no-shell-in-a-domain': 'error'
    }
  }
];
