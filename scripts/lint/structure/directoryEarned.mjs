import {readdirSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import {not} from '@ryandur/sand';
import {sitePaths} from './sitePaths.mjs';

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
  const isRouteModule = name => sitePaths.routeModules.has(sitePaths.fromRoot(join(directory, name)));
  return members.length > 1 || members.some(isRouteModule);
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

export const directoryEarned = {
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
      .filter(directory => sitePaths.isDirectory(directory) && not(earnsItsPlace(directory)))
      .forEach(directory => context.report({node, messageId: 'broken', data: {
        name: basename(directory), count: membersOf(directory).length === 1 ? 'one member' : 'no member'
      }}))
  })
};
