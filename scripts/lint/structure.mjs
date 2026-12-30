import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {basename, dirname, join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {has, maybe, not, nothing, some} from '@ryandur/sand';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = join(root, 'src');
const aliases = {'@components': 'src/components', '@navigation': 'src/navigation', '@banners': 'src/banners', '@feedback': 'src/feedback', '@environment': 'src/environment', '@frame': 'src/frame', '@page': 'src/page', '@pageName': 'src/pageName', '@pages': 'src/pages', '@transport': 'src/transport', '@__test_support': 'src/__test_support'};
const code = /\.(ts|tsx)$/;
const styleSheet = /\.css$/;
const indexNames = ['index.ts', 'index.tsx'];

const routeModules = new Set([
  'src/root.tsx', 'src/routes.ts',
  ...[...readFileSync(join(src, 'routes.ts'), 'utf8').matchAll(/'(pages\/[^']+\.tsx)'/g)].map(([, path]) => `src/${path}`)
]);

/** @param {string} file */
const fromRoot = file => relative(root, file).split(sep).join('/');
/** @param {string} file */
const isIndex = file => indexNames.some(name => file.endsWith(`/${name}`));
/** @param {string} file */
const isTestPlace = file => /\/__tests__\/|\/__test_support\//.test(`/${file}`);
/** @param {string} path */
const isDirectory = path => existsSync(path) && statSync(path).isDirectory();

/**
 * @param {string} specifier
 * @param {string} fromFile
 * @return {string} the path it names, or nothing for a package
 */
const pathNamedBy = (specifier, fromFile) => {
  const prefix = Object.keys(aliases).find(alias => specifier === alias || specifier.startsWith(`${alias}/`));
  return has(prefix) ? join(root, aliases[prefix], specifier.slice(prefix.length))
    : specifier.startsWith('.') ? join(dirname(fromFile), specifier) : '';
};

/**
 * @param {string} specifier
 * @param {string} fromFile
 * @return {{directory?: string, file?: string}}
 */
const resolved = (specifier, fromFile) => {
  const base = pathNamedBy(specifier, fromFile);
  if (specifier.includes('?') || base === '') return {};
  if (isDirectory(base)) return {directory: base};
  const file = maybe(['.ts', '.tsx'].map(extension => base + extension).find(existsSync))
    .or(() => (code.test(base) || styleSheet.test(base)) && existsSync(base) ? some(base) : nothing()).orElse('');
  if (not(has(file))) return {};
  return isIndex(file) ? {directory: dirname(file)} : {file};
};

/**
 * @param {string} directory
 * @param {string} file
 */
const inside = (directory, file) => not(relative(directory, file).startsWith('..'));

/**
 * @param {string} directory
 * @return {string[]}
 */
const sourceFiles = directory => readdirSync(directory, {withFileTypes: true}).flatMap(entry =>
  entry.isDirectory() ? sourceFiles(join(directory, entry.name))
    : code.test(entry.name) && not(entry.name.endsWith('.d.ts')) ? [join(directory, entry.name)] : []);

/** @param {string} names */
const namesIn = names => names.split(',')
  .map(name => name.replace(/^\s*type\s+/, '').split(/\s+as\s+/)[0].trim())
  .filter(name => name !== '');

/** @param {string} file */
const importsIn = file => [...readFileSync(file, 'utf8').matchAll(/(?:import|export)\s+(?:type\s+)?\{([^}]*)}\s+from\s+'([^']+)'/g)]
  .map(([, names, specifier]) => ({names: namesIn(names), specifier}));

/** @type {Map<string, Set<string>> | undefined} */
let wanted;

/**
 * @param {Map<string, Set<string>>} into
 * @param {string} file
 */
const noteWhatLeaves = (into, file) => importsIn(file).forEach(({names, specifier}) => {
  const {directory} = resolved(specifier, file);
  if (not(has(directory)) || inside(directory, file)) return;
  const needed = maybe(into.get(directory)).orElse(new Set());
  names.forEach(name => needed.add(name));
  into.set(directory, needed);
});

/** @param {string} directory */
const wantedFrom = directory => {
  if (not(has(wanted))) {
    wanted = new Map();
    [src, join(root, 'backend')].flatMap(sourceFiles).forEach(file => noteWhatLeaves(wanted, file));
  }
  return maybe(wanted.get(directory)).orElse(new Set());
};

/**
 * @param {string} description
 * @param {(file: string, report: (node: object, why: string) => void) => Record<string, Function>} check
 * @param {string[]} places the directories whose files it reads
 */
const ruleWith = (description, check, places = ['src/']) => ({
  meta: {type: 'problem', docs: {description}, schema: [], messages: {broken: '{{why}}'}},
  create: context => {
    const file = fromRoot(context.filename);
    if (not(places.some(place => file.startsWith(place))) || file.endsWith('.d.ts')) return {};
    return check(file, (node, why) => context.report({node, messageId: 'broken', data: {why}}));
  }
});

const typeDeclarations = new Set(['TSTypeAliasDeclaration', 'TSInterfaceDeclaration', 'TSDeclareFunction']);

/** @param {any} node */
const valuesExportedBy = node => {
  if (node.type !== 'ExportNamedDeclaration') return node.type === 'ExportDefaultDeclaration' || node.type === 'ExportAllDeclaration' ? 1 : 0;
  if (node.exportKind === 'type') return 0;
  if (has(node.declaration)) {
    if (typeDeclarations.has(node.declaration.type)) return 0;
    return node.declaration.type === 'VariableDeclaration' ? node.declaration.declarations.length : 1;
  }
  return node.specifiers.filter(specifier => specifier.exportKind !== 'type').length;
};

const oneExport = ruleWith('a file exports one module or one component, and its types', (file, report) => {
  if (isIndex(file) || routeModules.has(file)) return {};
  let count = 0;
  return {
    'ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration': node => {
      const values = valuesExportedBy(node);
      count += values;
      if (count > 1 && values > 0) report(node, 'a file exports one module or one component, and this is a second (.claude/rules/modules.md)');
    }
  };
});

// each is left out of the index beside it, for the reason above it
const readDirectly = new Set([
  // the plain-script tables read these two, and the components' index would bring React into their frames
  'src/components/modifierKeys.ts',
  'src/components/unions.ts',
  // the rail reads it through the Gallery's opening on every page, and the museums' index would bring the museums along
  'src/components/museums/museum.ts',
  // the stand-in users server reads it, and the components' index would bring React into its service worker
  'src/components/fibs.ts',
  // the stand-in users server and the build read it, and the usersServer index would bring the page's requests into its
  // service worker
  'src/components/roster/usersServer/usersServer.ts',
  // a component, and every page reads the components' index
  'src/components/MdnLink.tsx',
  // a component only the routes draw, and the root reads the closedRoom index on every page
  'src/page/closedRoom/ClosedRoom.tsx',
  // the plain-script tables read it, and the pageTime index would bring React into their frames
  'src/page/pageTime/browserClock.ts',
  // two pages read it, and every page reads the searchParams index
  'src/navigation/searchParams/boundedNumber.ts',
  // the rail reads it through Practice on every page, and the Record's index would bring the moments along
  'src/pages/Record/concerns.ts',
  // the rail reads it through Drag sort's book on every page, and the part's index exports components
  'src/pages/Demos/part/neighbors.ts',
  // the plain-script tables read the settings' index, and this hook would bring React into their frames
  'src/pages/Demos/readerSettings/useControls.ts',
  // it holds the site's style sheets as text for the frames, and the pages read the frame's index
  'src/pages/Demos/Tables/frame/siteStyleSheets.ts',
  // the Demos' route reads these, and the index.ts beside each one loads on every page
  'src/pages/Demos/DragAndDrop/partPages/dragSortPartsIndex.ts',
  'src/pages/Demos/Tables/partPages/tablesPartsIndex.ts'
]);

const backendDirectImports = new Set([
  ...readDirectly,
  // the stand-in users server reads its types, and the roster's index would bring React and the sortable table into its
  // worker's type check, which then fails
  'src/components/roster/profile.ts'
]);

const throughIndex = ruleWith('code outside a directory imports from the directory, never from a file inside it, and wears no sheet of it', (file, report) => {
  const at = join(root, file);
  const direct = file.startsWith('backend/') ? backendDirectImports : readDirectly;
  /** @param {any} node */
  const reach = node => {
    if (typeof node.source?.value !== 'string') return;
    const target = resolved(node.source.value, at);
    if (not(has(target.file)) || inside(dirname(target.file), at) || direct.has(fromRoot(target.file))) return;
    const directory = fromRoot(dirname(target.file));
    report(node, styleSheet.test(target.file)
      ? `${node.source.value} is in ${directory}, which doesn’t hold this file; a sheet several components wear sits in a directory above them all (.claude/rules/styles.md)`
      : `${node.source.value} is inside ${directory}; import it from the directory, through its index (.claude/rules/architecture.md)`);
  };
  return {'ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression': reach};
}, ['src/', 'backend/']);

/**
 * @param {string} file
 * @param {(path: string, specifier: string) => boolean} refused given an empty path for a package
 * @param {(node: any, specifier: string) => void} reached
 */
const importsWhere = (file, refused, reached) => {
  const at = join(root, file);
  /** @param {any} node */
  const reach = node => {
    if (typeof node.source?.value !== 'string') return;
    const path = pathNamedBy(node.source.value, at);
    if (refused(path, node.source.value)) reached(node, node.source.value);
  };
  return {'ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression': reach};
};

const noPageInComponent = ruleWith('no component imports from a page', (file, report) =>
  not(file.startsWith('src/components/')) ? {} : importsWhere(file, path => path !== '' && inside(join(src, 'pages'), path), (node, specifier) =>
    report(node, `${file} is in src/components, which imports nothing from a page, and ${specifier} is one (.claude/rules/architecture.md)`)));

const loadedByNode = 'src/pages/Practice/drawings/';

const scriptEndingPattern = /\.[cm]?[jt]sx?$/;

const noFileEnding = ruleWith('an import names a file without its ending', (file, report) =>
  file.startsWith(loadedByNode) ? {} : importsWhere(file,
    (path, specifier) => path !== '' && scriptEndingPattern.test(specifier),
    (node, specifier) => report(node,
      `${specifier} names its file's ending, and an import of code leaves it out everywhere but in ${loadedByNode} (.claude/rules/modules.md)`)));

const domainPathPattern = /^src\/components\/[a-z][^/]*\//;

const domainImportRoots = ['components', 'transport'].map(place => join(src, place));
const siteTestSupport = join(src, '__test_support');
const routerPackagePattern = /^@?react-router(\/|$)/;

/**
 * @param {string} file
 * @return {(path: string, specifier: string) => boolean}
 */
const isRefusedInDomain = file => (path, specifier) => path === ''
  ? routerPackagePattern.test(specifier)
  : inside(src, path)
    && not(domainImportRoots.some(place => inside(place, path)))
    && not(isTestPlace(file) && inside(siteTestSupport, path));

const noShellInDomain = ruleWith('a domain imports nothing of the site but its components and its transport, and never the router', (file, report) =>
  not(domainPathPattern.test(file)) ? {} : importsWhere(file, isRefusedInDomain(file), (node, specifier) =>
    report(node, `${file} is in a domain, which imports only from src/components and src/transport, and packages other than the router, and takes the rest, ${specifier} here, from the page that uses it (.claude/rules/architecture.md)`)));

/** @param {any} statement */
const exportsSomething = statement =>
  statement.type === 'ExportAllDeclaration' ||
  statement.type === 'ExportNamedDeclaration' && (has(statement.declaration) || statement.specifiers.length > 0);

const indexTopLevel = ruleWith('an index exports what code outside its directory imports, only that, and from its own top level', (file, report) => {
  if (not(isIndex(file))) return {};
  const at = join(root, file);
  const directory = dirname(at);
  /** @param {any} node */
  const fromTopLevel = node => {
    if (not(has(node.source))) return true;
    const target = resolved(node.source.value, at);
    return has(target.file) && dirname(target.file) === directory;
  };
  return {
    Program: program => {
      if (not(program.body.some(exportsSomething)))
        report(program, `${file} exports nothing, and a directory nothing outside imports has no index (.claude/rules/architecture.md)`);
    },
    'ExportNamedDeclaration, ExportAllDeclaration': node => {
      if (not(fromTopLevel(node))) {
        report(node, `an index exports only from its own directory's top level, not from ${node.source.value}`);
      } else if (node.type === 'ExportAllDeclaration') {
        report(node, 'an index names what it exports, so a reader sees what leaves the directory');
      } else {
        const needed = wantedFrom(directory);
        node.specifiers.filter(specifier => specifier.exportKind !== 'type' && not(needed.has(specifier.exported.name)))
          .forEach(specifier => report(specifier, `nothing outside ${fromRoot(directory)} imports ${specifier.exported.name}, so its index does not export it`));
      }
    }
  };
});

const kindNames = new Set(['common', 'shared', 'util', 'utils', 'helper', 'helpers', 'misc']);

const contextNamePattern = /contexts?$/i;

const byFeature = ruleWith('a directory names a feature, never a kind of file or a React context, and has no dash', (file, report) => ({
  Program: node => {
    const directories = file.split('/').slice(0, -1);
    directories.filter(part => kindNames.has(part.toLowerCase()))
      .forEach(part => report(node, `${part} names a kind of file; files group by feature or bounded context`));
    directories.filter(part => contextNamePattern.test(part))
      .forEach(part => report(node, `${part} names a React mechanism; name the folder for what it holds`));
    directories.filter(part => part.includes('-'))
      .forEach(part => report(node, `${part} has a dash; a directory is camelCase, or PascalCase for a component or a page`));
  }
}));

const uncounted = /^(index\.tsx?|__tests__|__test_support|\..*)$/;

/**
 * @param {string} directory
 * @return {string[]}
 */
const membersOf = directory => readdirSync(directory, {withFileTypes: true})
  .filter(({name}) => not(uncounted.test(name)))
  .filter(member => not(member.isDirectory()) || earnsItsPlace(join(directory, member.name)))
  .map(({name}) => name);

/**
 * @param {string} directory
 * @return {boolean}
 */
const earnsItsPlace = directory => {
  const members = membersOf(directory);
  return members.length > 1 || members.some(name => routeModules.has(fromRoot(join(directory, name))));
};

/**
 * @param {string} directory
 * @return {string[]} it and the directories above it, up to one that lies directly in src
 */
const directoriesUnderSrc = directory => {
  const above = dirname(directory);
  return above === directory || basename(directory) === 'src' || basename(above) === 'src' ? []
    : [directory, ...directoriesUnderSrc(above)];
};

const directoryEarned = {
  meta: {
    type: 'problem',
    docs: {description: 'two members earn a directory'},
    schema: [],
    messages: {
      broken: '{{name}} holds {{count}} besides its index, its specs and its test support, and two earn a directory (.claude/rules/architecture.md)'
    }
  },
  create: context => ({
    Program: node => directoriesUnderSrc(dirname(context.filename))
      .filter(directory => isDirectory(directory) && not(earnsItsPlace(directory)))
      .forEach(directory => context.report({node, messageId: 'broken', data: {
        name: basename(directory), count: membersOf(directory).length === 1 ? 'one member' : 'no member'
      }}))
  })
};

const codeFile = /\.(ts|tsx|mjs|cjs|js)$/;

const routerFilePattern = /^src\/(pages\/.+\/(route|tab)\.tsx|root\.tsx|entry\.[^/]+)$/;

/**
 * @param {any} declaration
 * @return {any[]}
 */
const declarationsIn = declaration =>
  declaration.type === 'VariableDeclaration' ? declaration.declarations : [declaration];

const functions = ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'];

/**
 * @param {any} declared
 * @return {boolean}
 */
const isFunction = ({type, init}) => functions.includes(maybe(init).orElse({type}).type);

/**
 * @param {any} declared
 * @return {boolean}
 */
const isComponent = declared => /^[A-Z]/.test(declared.id.name) &&
  (isFunction(declared) || declared.id.typeAnnotation?.typeAnnotation.typeName?.name === 'FC');

/**
 * @param {any} program
 * @return {boolean}
 */
const exportsComponent = program => {
  const exports = program.body.filter(({type}) => type === 'ExportNamedDeclaration');
  const names = exports.flatMap(({specifiers}) => specifiers).map(({local}) => local.name);
  const exportedByName = program.body.flatMap(declarationsIn).filter(({id}) => names.includes(id?.name));
  const exportedWhereMade = exports.map(({declaration}) => declaration).filter(has).flatMap(declarationsIn);
  return [...exportedByName, ...exportedWhereMade].some(isComponent);
};

/**
 * @param {string} file
 * @param {any} program
 * @return {{shape: RegExp, why: string}}
 */
const nameWanted = (file, program) => {
  if (isTestPlace(file) || file.startsWith('e2e/'))
    return {shape: /^[A-Za-z][A-Za-z0-9]*$/, why: 'is a test or its support, so its name has no dash'};
  return file.endsWith('.tsx') && exportsComponent(program)
    ? {shape: /^[A-Z][A-Za-z0-9]*$/, why: 'exports a component, so its file is PascalCase'}
    : {shape: /^[a-z][A-Za-z0-9]*$/, why: 'exports no component, a function or a value typed FC, so its file is camelCase'};
};

/**
 * macOS takes two names that differ only by case for one file, and an import without its extension reads either.
 * @param {string} file
 * @return {string | undefined}
 */
const twinOf = file => {
  const stem = basename(file).replace(codeFile, '');
  const beside = readdirSync(dirname(file)).filter(name => codeFile.test(name));
  // on macOS a path in the wrong case exists too, so the name has to be the one on disk
  return beside.includes(basename(file)) ? beside.find(name => name.replace(codeFile, '') !== stem &&
    name.replace(codeFile, '').toLowerCase() === stem.toLowerCase()) : undefined;
};

/** @param {string} name */
const wordsIn = name => name.match(/[A-Z]?[a-z0-9]+|[A-Z]+(?![a-z])/g) ?? [];
const refusedNameWords = new Set([
  'a', 'an', 'the',
  'what', 'why', 'how', 'where', 'when', 'which', 'whether', 'who', 'whom', 'whose',
  'that'
]);
const refusedComponentWords = new Set([...refusedNameWords, 'we', 'you', 'it', 'once', 'until', 'to', 'as']);

/**
 * @param {string} name
 * @param {Set<string>} refused
 */
const refusedWordIn = (name, refused) => wordsIn(name).find((word, at, words) => {
  const isLetter = at === words.length - 1 && word === 'A';
  return refused.has(word.toLowerCase()) && not(isLetter);
});

const componentName = {
  meta: {
    type: 'problem',
    docs: {description: 'a component has a noun for its name, never an article, a question word or a clause'},
    schema: [],
    messages: {broken: '{{name}} has {{word}} in it; name a component with the noun for what it is (.claude/rules/components.md)'}
  },
  create: context => {
    /** @param {any} declared */
    const read = declared => {
      if (not(has(declared.id)) || declared.id.type !== 'Identifier' || not(isComponent(declared))) return;
      const word = refusedWordIn(declared.id.name, refusedComponentWords);
      if (has(word)) context.report({node: declared.id, messageId: 'broken', data: {name: declared.id.name, word}});
    };
    return {VariableDeclarator: read, FunctionDeclaration: read};
  }
};

/**
 * @param {any} program
 * @param {(declared: any) => boolean} wanted
 * @return {Set<string>}
 */
const namesDeclaredIn = (program, wanted) => new Set(program.body
  .map(statement => maybe(statement.declaration).orElse(statement))
  .flatMap(declarationsIn)
  .filter(({id}) => id?.type === 'Identifier')
  .filter(wanted)
  .map(({id}) => id.name));

const nounName = {
  meta: {
    type: 'problem',
    docs: {description: 'a type and an exported value have a noun for a name, never an article, a question word or a clause'},
    schema: [],
    messages: {broken: '{{name}} has {{word}} in it; name it with the noun for what it is (.claude/rules/modules.md)'}
  },
  create: context => {
    const file = fromRoot(context.filename);
    const program = context.sourceCode.ast;
    const builders = file.includes('/__test_support/') ? namesDeclaredIn(program, isFunction) : new Set();
    const leftToComponentName = file.endsWith('.tsx') ? namesDeclaredIn(program, isComponent) : new Set();
    const read = new Set();
    /** @param {any} id */
    const readName = id => {
      // an export name in quotes is a string, which has a value and no name
      const name = maybe(id.name).orElse(id.value);
      if (read.has(name)) return;
      read.add(name);
      const named = builders.has(name) ? name.replace(/^an?(?=[A-Z])/, '') : name;
      const word = refusedWordIn(named, refusedNameWords);
      if (has(word)) context.report({node: id, messageId: 'broken', data: {name, word}});
    };
    /** @param {any} id */
    const readValue = id => {
      if (not(leftToComponentName.has(id.name))) readName(id);
    };
    return {
      'TSTypeAliasDeclaration, TSInterfaceDeclaration, TSEnumDeclaration': ({id}) => readName(id),
      ExportNamedDeclaration: ({declaration, source, specifiers}) => {
        specifiers.filter(({local, exported}) => not(has(source)) || local.name !== exported.name)
          .forEach(({exported}) => readValue(exported));
        if (not(has(declaration))) return;
        // ESLint counts a function's parameters among the variables it declares
        context.sourceCode.getDeclaredVariables(declaration)
          .filter(({defs}) => defs.every(({type}) => type !== 'Parameter'))
          .forEach(({identifiers: [id]}) => readValue(id));
      },
      'ExportAllDeclaration[exported]': ({exported}) => readValue(exported)
    };
  }
};

const fileNameCase = {
  meta: {
    type: 'problem',
    docs: {description: 'a component has a PascalCase file, and every other module a camelCase one'},
    schema: [],
    messages: {
      broken: '{{name}} {{why}} (.claude/rules/modules.md)',
      twin: '{{name}} differs from {{twin}} only by case, and macOS takes them for one file'
    }
  },
  create: context => {
    const file = fromRoot(context.filename);
    if (file.endsWith('.d.ts') || isIndex(file) || routerFilePattern.test(file)) return {};
    const [name] = file.split('/').at(-1).split('.');
    return {Program: program => {
      const {shape, why} = nameWanted(file, program);
      if (not(shape.test(name))) context.report({node: program, messageId: 'broken', data: {name, why}});
      const twin = existsSync(context.filename) ? twinOf(context.filename) : undefined;
      if (has(twin)) context.report({node: program, messageId: 'twin', data: {name: basename(file), twin}});
    }};
  }
};

export const structure = {
  rules: {
    'one-export': oneExport,
    'through-index': throughIndex,
    'no-page-in-a-component': noPageInComponent,
    'no-file-ending': noFileEnding,
    'no-shell-in-a-domain': noShellInDomain,
    'index-top-level': indexTopLevel,
    'by-feature': byFeature,
    'directory-earned': directoryEarned,
    'component-name': componentName,
    'noun-name': nounName,
    'file-name-case': fileNameCase
  }
};
