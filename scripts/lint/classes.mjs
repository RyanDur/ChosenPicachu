import {empty, has, is, maybe, not} from '@ryandur/sand';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * @template T
 * @param {() => T} read
 * @param {T} gone
 * @returns {T}
 */
const unlessGone = (read, gone) => {
  try {
    return read();
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return gone;
    throw error;
  }
};

const entriesOf = directory => unlessGone(() => readdirSync(directory, {withFileTypes: true}), []);

const folders = directory => [directory, ...entriesOf(directory)
  .filter(entry => entry.isDirectory()).flatMap(entry => folders(join(directory, entry.name)))];

const sheetsIn = directories => directories.flatMap(directory => entriesOf(directory)
  .filter(entry => not(entry.isDirectory()) && entry.name.endsWith('.css')).map(entry => join(directory, entry.name)));

const textOf = file => unlessGone(() => readFileSync(file, 'utf8'), '');

const selectorsOf = sheet => [...textOf(sheet).replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{};]+)\{/g)]
  .map(([, selector]) => selector.trim())
  .filter(selector => not(selector.startsWith('@')))
  .map(selector => selector.replace(/"[^"]*"|'[^']*'/g, ''));

const classesIn = selector => [...selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(([, name]) => name);

const stampOf = paths => paths.map(path => `${path} ${maybe(statSync(path, {throwIfNoEntry: false}))
  .map(({mtimeMs, ctimeMs, size, ino}) => [mtimeMs, ctimeMs, size, ino].join(' ')).orElse('gone')}`).join('\n');

/**
 * @param {Set<string>} near
 * @param {string} prefix
 */
const opens = (near, prefix) => [...near].some(name => name.startsWith(prefix));

const htmlClass = '__htmlClass';

const joinsClasses = callee => callee.type === 'MemberExpression' && callee.object.type === 'Identifier'
  && callee.object.name === 'classes' && not(callee.computed) && callee.property.name === 'of';

const wornClasses = (node, wear) => {
  if (not(node)) return;
  switch (node.type) {
    case 'Literal':
      if (typeof node.value === 'string') wear(node, node.value.split(/\s+/).filter(Boolean));
      return;
    case 'TemplateLiteral':
      node.quasis.forEach((quasi, at) => {
        const words = quasi.value.cooked.split(/\s+/);
        const tail = at < node.quasis.length - 1 ? maybe(words.pop()).orElse('') : '';
        if (has(tail)) wear(node, [], [tail]);
        wear(node, words.filter(Boolean));
      });
      return;
    case 'LogicalExpression':
      if (node.operator !== '&&') wornClasses(node.left, wear);
      wornClasses(node.right, wear);
      return;
    case 'ConditionalExpression':
      wornClasses(node.consequent, wear);
      wornClasses(node.alternate, wear);
      return;
    case 'CallExpression':
      if (joinsClasses(node.callee)) node.arguments.forEach(argument => wornClasses(argument, wear));
      return;
    case 'ArrayExpression':
      node.elements.forEach(element => wornClasses(element, wear));
      return;
    case 'ObjectExpression':
      node.properties.filter(property => property.type === 'Property')
        .forEach(property => wornClasses(property.value, wear));
      return;
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      wornClasses(node.expression, wear);
      return;
    case 'ArrowFunctionExpression':
      wornClasses(node.body, wear);
  }
};

const firstWorn = node => {
  if (not(node)) return [];
  if (node.type === 'ArrowFunctionExpression') return firstWorn(node.body);
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value.split(/\s+/).filter(Boolean);
  if (node.type === 'CallExpression' && joinsClasses(node.callee)) {
    const statics = node.arguments.filter(argument => argument.type === 'Literal' && typeof argument.value === 'string');
    const [first] = node.arguments;
    return is(first) && first.type === 'Literal' ? statics.flatMap(argument => argument.value.split(/\s+/)) : [];
  }
  return [];
};

const looksName = /Look$/;

const classPositions = visit => ({
  VariableDeclarator: node => {
    if (node.id.type === 'Identifier' && looksName.test(node.id.name)) visit(node.init);
  },
  JSXAttribute: node => {
    if (node.name.name !== 'className' || empty(node.value)) return;
    visit(node.value.type === 'JSXExpressionContainer' ? node.value.expression : node.value);
  },
  CallExpression: node => {
    const {callee} = node;
    if (callee.type === 'Identifier' && callee.name === htmlClass) visit(node.arguments[0]);
    if (callee.type === 'MemberExpression' && is(callee.object.property) && callee.object.property.name === 'classList' && ['add', 'remove', 'toggle'].includes(callee.property.name)) {
      node.arguments.slice(0, callee.property.name === 'toggle' ? 1 : undefined).forEach(visit);
    }
  }
});

const typedWrappers = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression']);

const wordsOf = names => names.split(/\s+/).filter(Boolean);

const untyped = node => typedWrappers.has(node.type) ? untyped(node.expression) : node;

const isFunction = ({type}) =>
  ['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration'].includes(type);

const variableNamed = (name, scope) => {
  if (empty(scope)) return undefined;
  const variable = scope.set.get(name);
  return empty(variable) ? variableNamed(name, scope.upper) : variable;
};

/**
 * @param {any} callee
 * @returns {boolean} whether it joins an array, as [card, 'lifted'].join(' ') does
 */
const joinsAnArray = callee =>
  callee.type === 'MemberExpression' && not(callee.computed) && callee.property.name === 'join';

/**
 * @param {readonly any[]} given what join is called with
 * @returns {string} what it puts between two pieces, taken for a space where the lint cannot read it
 */
const separatorIn = ([separator]) => {
  if (empty(separator)) return ',';
  return separator.type === 'Literal' && typeof separator.value === 'string' ? separator.value : ' ';
};

const keepsClassesApart = given => /\s/.test(separatorIn(given));

/**
 * @param {any} node
 * @param {any} scope
 * @param {readonly any[]} followed the values already read on the way here
 * @returns {string} the class names it can give an element at once, the longer list where it picks one of two
 */
const namesHeld = (node, scope, followed = []) => {
  const value = untyped(node);
  const held = part => empty(part) ? '' : namesHeld(part, scope, [...followed, value]);
  const listed = parts => parts.map(held).join(' ');
  const longer = (one, other) => wordsOf(one).length < wordsOf(other).length ? other : one;
  if (followed.includes(value)) return '';
  if (isFunction(value)) return empty(value.params) ? held(value.body) : '';
  switch (value.type) {
    case 'Literal':
      return typeof value.value === 'string' ? value.value : '';
    case 'TemplateLiteral':
      return value.quasis.map(({value: {cooked}}, place) => cooked + held(value.expressions[place])).join('');
    case 'BinaryExpression':
      return value.operator === '+' ? held(value.left) + held(value.right) : '';
    case 'ArrayExpression':
      return listed(value.elements);
    case 'SpreadElement':
      return held(value.argument);
    case 'CallExpression':
      if (joinsAnArray(value.callee)) {
        const pieces = value.callee.object;
        if (pieces.type === 'ArrayExpression') return pieces.elements.map(held).join(separatorIn(value.arguments));
        return keepsClassesApart(value.arguments) ? held(pieces) : '';
      }
      return joinsClasses(value.callee) ? listed(value.arguments) : '';
    case 'LogicalExpression':
      return value.operator === '&&' ? held(value.right) : longer(held(value.left), held(value.right));
    case 'ConditionalExpression':
      return longer(held(value.consequent), held(value.alternate));
    case 'BlockStatement':
      return value.body.length === 1 ? held(value.body[0]) : '';
    case 'ReturnStatement':
      return held(value.argument);
    case 'Identifier': {
      const [definition] = variableNamed(value.name, scope)?.defs ?? [];
      return definition?.type === 'Variable' && definition.node.id.type === 'Identifier' ? held(definition.node.init) : '';
    }
    default:
      return '';
  }
};

/**
 * @param {any} record an object written out
 * @returns {readonly string[]} the words of a record that holds only strings, two or more, and none for any other
 */
const wordsKept = record => {
  /** @type {readonly any[]} */
  const kept = record.properties.map(({type, value}) => type === 'Property' ? value : undefined);
  const texts = kept.flatMap(value => value?.type === 'Literal' && typeof value.value === 'string' ? [value.value] : []);
  return texts.length > 1 && texts.length === kept.length ? texts.flatMap(wordsOf) : [];
};

/**
 * @param {any} record an object written out
 * @returns {boolean} whether a constant named for a look holds it, however deep
 */
const isInALook = ({parent}) => {
  if (parent.type === 'VariableDeclarator') return looksName.test(parent.id.name ?? '');
  const isPartOfAValue = typedWrappers.has(parent.type)
    || ['Property', 'ObjectExpression', 'ArrayExpression'].includes(parent.type);
  return isPartOfAValue ? isInALook(parent) : false;
};

const holdsSeveral = (node, scope) => wordsOf(namesHeld(node, scope)).length > 1;

const heldLists = (node, found) => {
  if (not(node)) return;
  switch (node.type) {
    case 'Identifier':
    case 'MemberExpression':
      found(node);
      return;
    case 'TemplateLiteral':
      node.expressions.forEach(expression => heldLists(expression, found));
      return;
    case 'CallExpression':
      if (joinsAnArray(node.callee)) {
        const pieces = node.callee.object;
        if (pieces.type === 'ArrayExpression' || keepsClassesApart(node.arguments)) heldLists(pieces, found);
      } else if (joinsClasses(node.callee)) node.arguments.forEach(argument => heldLists(argument, found));
      else if (node.callee.type === 'Identifier') found(node.callee);
      return;
    case 'ArrayExpression':
      node.elements.forEach(element => heldLists(element, found));
      return;
    case 'BinaryExpression':
      if (node.operator !== '+') return;
      heldLists(node.left, found);
      heldLists(node.right, found);
      return;
    case 'SpreadElement':
      heldLists(node.argument, found);
      return;
    case 'LogicalExpression':
      if (node.operator !== '&&') heldLists(node.left, found);
      heldLists(node.right, found);
      return;
    case 'ConditionalExpression':
      heldLists(node.consequent, found);
      heldLists(node.alternate, found);
  }
};

/**
 * @param {any} worn
 * @returns {boolean} whether it is called, so what it answers is worn and not what it holds
 */
const isCalled = worn => worn.parent.type === 'CallExpression' && worn.parent.callee === worn;

/**
 * @param {any} worn a name, or a member picked from one by its own name, as looks.runs is
 * @param {any} scope
 * @returns {(definition: any) => boolean} whether a definition of that name holds a list of classes
 */
const holdsAList = (worn, scope) => ({type, node}) => {
  if (type === 'ImportBinding' && isCalled(worn)) return false;
  if (type === 'ImportBinding') return worn.type === 'Identifier' || not(worn.computed);
  if (type === 'FunctionName') return worn.type === 'Identifier' && holdsSeveral(node, scope);
  if (type !== 'Variable' || node.id.type !== 'Identifier' || empty(node.init)) return false;
  if (worn.type === 'Identifier') return holdsSeveral(node.init, scope);
  const record = untyped(node.init);
  if (is(worn.computed) || record.type !== 'ObjectExpression') return false;
  return is(record.properties.some(({key, value}) =>
    has(key) && (key.name ?? key.value) === worn.property.name && holdsSeveral(value, scope)));
};

const noListHeld = {
  meta: {type: 'problem', messages: {
    held: '{{name}} holds a list of classes: write the classes on the element, and give a look several elements share one class in src/styles (.claude/rules/components.md)',
    unseen: 'this lint cannot see what the imported {{name}} holds, one class or a list: write the classes on the element, and give a look several elements share one class in src/styles (.claude/rules/components.md)'
  }},
  create: context => ({
    JSXAttribute: node => {
      if (not(/[cC]lassName$/.test(node.name.name)) || empty(node.value) || node.value.type !== 'JSXExpressionContainer') return;
      const {expression} = node.value;
      heldLists(expression.type === 'ArrowFunctionExpression' ? expression.body : expression, worn => {
        const holder = worn.type === 'Identifier' ? worn : worn.object;
        if (holder.type !== 'Identifier') return;
        const scope = context.sourceCode.getScope(worn);
        const variable = variableNamed(holder.name, scope);
        if (has(variable) && is(variable.defs.some(holdsAList(worn, scope)))) {
          const isImported = is(variable.defs.some(({type}) => type === 'ImportBinding'));
          context.report({node: worn, messageId: isImported ? 'unseen' : 'held', data: {name: context.sourceCode.getText(worn)}});
        }
      });
    }
  })
};

const html = {
  preprocess: text => [{
    text: text.split('\n').map(line => [...line.matchAll(/class="([^"]*)"/g)]
      .map(([, names]) => `${htmlClass}(${JSON.stringify(names)});`).join(' ')).join('\n'),
    filename: 'classes.htmlclasses'
  }],
  postprocess: messages => messages.flat()
};

/** @param {string} src */
export const classesOver = src => {
  const isShared = sheet => {
    const path = relative(src, sheet);
    return path.startsWith('styles/') || path === 'index.css';
  };

  const readingOf = sheets => {
    /** @type {Set<string>} */
    const own = new Set();
    /** @type {Set<string>} */
    const shared = new Set();
    /** @type {Map<string, Set<string>>} */
    const bySheet = new Map();
    for (const sheet of sheets) {
      const names = new Set(selectorsOf(sheet).flatMap(classesIn));
      bySheet.set(sheet, names);
      names.forEach(name => (isShared(sheet) ? shared : own).add(name));
    }
    shared.forEach(name => own.delete(name));
    return {own, shared, bySheet};
  };

  const stampedFolders = (triesLeft = 3) => {
    const directories = folders(src);
    const stamp = stampOf(directories);
    if (folders(src).join('\n') === directories.join('\n')) return {directories, stamp};
    return triesLeft === 0 ? {directories, stamp: 'unsettled'} : stampedFolders(triesLeft - 1);
  };

  const stampOfBoth = (directories, sheets) => `${stampOf(directories)}\n${stampOf(sheets)}`;

  let lastRead = {directories: [], sheets: [], stamp: '', reading: readingOf([])};

  // WebStorm's ESLint service keeps one process across branch switches.
  const sheetClasses = () => {
    const {directories: watched, sheets: read, stamp: stamped} = lastRead;
    if (has(watched) && stampOfBoth(watched, read) === stamped) return lastRead.reading;
    const {directories, stamp} = stampedFolders();
    const sheets = sheetsIn(directories);
    lastRead = {directories, sheets, stamp: `${stamp}\n${stampOf(sheets)}`, reading: readingOf(sheets)};
    return lastRead.reading;
  };

  /** @param {string} directory */
  const framedSheetsIn = directory => entriesOf(directory)
    .filter(entry => not(entry.isDirectory())).map(({name}) => name)
    .filter(name => /\.tsx?$/.test(name))
    .map(name => textOf(join(directory, name)))
    .flatMap(text => [...text.matchAll(/import\s+\w+\s+from\s+'([^']+\.css)\?frame'/g)].map(([, specifier]) =>
      specifier.startsWith('@components/')
        ? join(src, 'components', specifier.slice('@components/'.length))
        : join(directory, specifier)));

  /** @param {string} text */
  const drawnSheetsIn = text =>
    [...text.matchAll(/sheet: 'src\/([^']+\.css)'/g)].map(([, address]) => join(src, address));

  /**
   * @param {string} directory
   * @returns {string[]}
   */
  const homesOf = directory =>
    directory === src || not(directory.startsWith(src)) ? [src] : [directory, ...homesOf(dirname(directory))];

  /**
   * @param {string} file
   * @param {string} text
   */
  const nearbyOf = (file, text) => {
    const {shared, bySheet} = sheetClasses();
    const page = file.includes('.html/') ? file.slice(0, file.indexOf('.html/') + '.html'.length) : file;
    const directory = dirname(page);
    const near = new Set(shared);
    for (const [sheet, names] of bySheet) {
      const home = dirname(sheet);
      if (directory === home || directory.startsWith(home + '/')) names.forEach(name => near.add(name));
    }
    [...homesOf(directory).flatMap(framedSheetsIn), ...drawnSheetsIn(text)]
      .forEach(sheet => maybe(bySheet.get(sheet)).orElse(new Set()).forEach(name => near.add(name)));
    return near;
  };

  const classDefined = {
    meta: {type: 'problem', messages: {
      undefined: '"{{name}}" is read by no sheet beside this file, above it, or in src/styles; a class an element wears is one a sheet near it reads',
      unopened: 'no class begins "{{prefix}}"; a class an element wears is one a sheet reads'
    }},
    create: context => {
      const near = nearbyOf(context.filename, context.sourceCode.text);
      return classPositions(node => wornClasses(node, (at, names, prefixes = []) => {
        names.filter(name => not(near.has(name))).forEach(name => context.report({node: at, messageId: 'undefined', data: {name}}));
        prefixes.filter(prefix => not(opens(near, prefix))).forEach(prefix => context.report({node: at, messageId: 'unopened', data: {prefix}}));
      }));
    }
  };

  const ownClassFirst = {
    meta: {type: 'problem', messages: {
      behind: '"{{name}}" is this element\'s own class and comes first, before the shared words it wears'
    }},
    create: context => {
      const {own} = sheetClasses();
      return classPositions(node => {
        const names = firstWorn(node);
        const mine = names.find(name => own.has(name));
        if (typeof mine === 'string' && not(own.has(names[0]))) context.report({node, messageId: 'behind', data: {name: mine}});
      });
    }
  };

  const recordNamedLook = {
    meta: {type: 'problem', messages: {
      unnamed: 'a record of classes goes in a constant whose name ends in Look, so class-defined reads it (.claude/rules/components.md)'
    }},
    create: context => {
      const {own, shared} = sheetClasses();
      /**
       * @param {string} word one with no dash can be a class and an everyday word at once, as closed is
       * @returns {boolean}
       */
      const isPlainlyAClass = word => word.includes('-') && (own.has(word) || shared.has(word));
      return {
        ObjectExpression: node => {
          const words = wordsKept(node);
          const holdsClasses = words.length > 0 && words.every(isPlainlyAClass);
          if (holdsClasses && not(isInALook(node))) context.report({node, messageId: 'unnamed'});
        }
      };
    }
  };

  return {
    rules: {
      'class-defined': classDefined, 'own-class-first': ownClassFirst, 'no-list-held': noListHeld,
      'record-named-look': recordNamedLook
    },
    processors: {html}
  };
};

export const classes = classesOver(join(root, 'src'));
