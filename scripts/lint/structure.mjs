import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {has, maybe, not, nothing, some} from '@ryandur/sand';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = join(root, 'src');
const aliases = {'@components': 'src/components', '@navigation': 'src/navigation', '@banners': 'src/banners', '@feedback': 'src/feedback', '@environment': 'src/environment', '@page': 'src/page', '@page-name': 'src/page-name', '@pages': 'src/pages', '@transport': 'src/transport'};
const code = /\.(ts|tsx)$/;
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
/** @param {string} directory */
const hasIndex = directory => indexNames.some(name => existsSync(join(directory, name)));

/**
 * @param {string} specifier
 * @param {string} fromFile
 * @return {{directory?: string, file?: string}}
 */
const resolved = (specifier, fromFile) => {
  const prefix = Object.keys(aliases).find(alias => specifier === alias || specifier.startsWith(`${alias}/`));
  const base = has(prefix) ? join(root, aliases[prefix], specifier.slice(prefix.length))
    : specifier.startsWith('.') ? join(dirname(fromFile), specifier) : '';
  if (specifier.includes('?') || base === '') return {};
  if (isDirectory(base)) return {directory: base};
  const file = maybe(['.ts', '.tsx'].map(extension => base + extension).find(existsSync))
    .or(() => code.test(base) && existsSync(base) ? some(base) : nothing()).orElse('');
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
    sourceFiles(src).forEach(file => noteWhatLeaves(wanted, file));
  }
  return maybe(wanted.get(directory)).orElse(new Set());
};

/**
 * @param {string} description
 * @param {(file: string, report: (node: object, why: string) => void) => Record<string, Function>} check
 */
const ruleWith = (description, check) => ({
  meta: {type: 'problem', docs: {description}, schema: [], messages: {broken: '{{why}}'}},
  create: context => {
    const file = fromRoot(context.filename);
    if (not(file.startsWith('src/')) || file.endsWith('.d.ts')) return {};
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
      if (count > 1 && values > 0) report(node, 'a file exports one module or one component, and this is a second (AGENTS.md, Code style)');
    }
  };
});

const everyDirectoryHasAnIndex = ruleWith('every directory of code has an index', (file, report) => {
  const directory = dirname(join(root, file));
  // a route module is the framework's door, so a file that is one asks for no index beside it
  if (isTestPlace(file) || directory === src || routeModules.has(file)) return {};
  return {
    'Program:exit': program => {
      if (not(hasIndex(directory))) report(program, `${fromRoot(directory)} has no index.ts, and every directory of code has one`);
    }
  };
});

const throughIndex = ruleWith('code outside a directory imports from the directory, never from a file inside it', (file, report) => {
  const at = join(root, file);
  /** @param {any} node */
  const reach = node => {
    if (not(has(node.source))) return;
    const target = resolved(node.source.value, at);
    if (not(has(target.file)) || inside(dirname(target.file), at)) return;
    report(node, `${node.source.value} reaches past the index of ${fromRoot(dirname(target.file))}; import from the directory`);
  };
  return {ImportDeclaration: reach, ExportNamedDeclaration: reach, ExportAllDeclaration: reach};
});

const indexTopLevel = ruleWith('an index exports only what code outside its directory imports, from its own top level', (file, report) => {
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

const byFeature = ruleWith('a directory names a feature, never a kind of file', (file, report) => ({
  Program: node => file.split('/').slice(0, -1).filter(part => kindNames.has(part.toLowerCase()))
    .forEach(part => report(node, `${part} names a kind of file; files group by feature or bounded context`))
}));

const framework = /^src\/(pages\/.+\/(route|tab)\.tsx|root\.tsx|routes\.ts|entry\.[^/]+)$/;
const sharedSheets = new Set([
  'src/pages/Demos/Charts/chart-card.css',
  'src/pages/Demos/DragAndDrop/sortable-list.css',
  'src/pages/Demos/Tables/Builds/still-table.css'
]);

/** @param {string} file */
const isTestCode = file => isTestPlace(file) || file.startsWith('e2e/');

/**
 * @param {any} node
 * @return {string[]}
 */
const valueNamesExportedBy = node => {
  if (node.exportKind === 'type') return [];
  if (not(has(node.declaration))) return node.specifiers
    .filter(specifier => specifier.exportKind !== 'type').map(specifier => specifier.exported.name);
  if (node.declaration.type === 'VariableDeclaration') return node.declaration.declarations.map(({id}) => id.name);
  return node.declaration.type === 'FunctionDeclaration' ? [node.declaration.id.name] : [];
};

/**
 * @param {string} source
 * @param {string} file
 * @return {string}
 */
const dashedSheet = (source, file) => {
  const path = source.split('?')[0];
  if (not(/^[^/]*-[^/]*\.css$/.test(path.split('/').at(-1)))) return '';
  const prefix = Object.keys(aliases).find(alias => path.startsWith(`${alias}/`));
  if (has(prefix)) return join(aliases[prefix], path.slice(prefix.length)).split(sep).join('/');
  return path.startsWith('.') ? join(dirname(file), path).split(sep).join('/') : '';
};

const fileNameCase = {
  meta: {
    type: 'problem',
    docs: {description: 'a component file is PascalCase, every other module camelCase, and no file name or sheet it imports has a dash'},
    schema: [],
    messages: {broken: '{{why}}'}
  },
  create: context => {
    const file = fromRoot(context.filename);
    const [name] = file.split('/').at(-1).split('.');
    if (file.endsWith('.d.ts') || framework.test(file) || isIndex(file)) return {};
    /** @param {object} node @param {string} why */
    const report = (node, why) => context.report({node, messageId: 'broken', data: {why}});
    /** @param {any} node */
    const sheetImport = node => {
      const sheet = dashedSheet(node.source.value, file);
      if (has(sheet) && not(sharedSheets.has(sheet))) report(node, `${sheet} has a dash; a component's style sheet takes its component's name, and a sheet several components share is listed in sharedSheets (AGENTS.md, Code style)`);
    };
    if (isTestCode(file)) return {
      ImportDeclaration: sheetImport,
      Program: node => {
        if (not(/^[A-Za-z][A-Za-z0-9]*$/.test(name))) report(node, `${name} takes its subject's case, PascalCase or camelCase, with no dash (AGENTS.md, Code style)`);
      }
    };
    let component = false;
    return {
      ImportDeclaration: sheetImport,
      ExportNamedDeclaration: node => {
        if (file.endsWith('.tsx') && valueNamesExportedBy(node).some(exported => /^[A-Z]/.test(exported))) component = true;
      },
      'Program:exit': node => {
        if (component && not(/^[A-Z][A-Za-z0-9]*$/.test(name))) report(node, `${name} exports a component, so its file is PascalCase (AGENTS.md, Code style)`);
        if (not(component) && not(/^[a-z][A-Za-z0-9]*$/.test(name))) report(node, `${name} is a module, not a component, so its file is camelCase (AGENTS.md, Code style)`);
      }
    };
  }
};

export const structure = {
  rules: {
    'one-export': oneExport,
    'has-index': everyDirectoryHasAnIndex,
    'through-index': throughIndex,
    'index-top-level': indexTopLevel,
    'by-feature': byFeature,
    'file-name-case': fileNameCase
  }
};
