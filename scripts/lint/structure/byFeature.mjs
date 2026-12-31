import {fileRule} from './fileRule.mjs';

const kindNames = new Set(['common', 'shared', 'util', 'utils', 'helper', 'helpers', 'misc']);

const contextNamePattern = /contexts?$/i;

export const byFeature = fileRule('a directory names a feature, never a kind of file or a React context, and has no dash', (file, report) => ({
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
