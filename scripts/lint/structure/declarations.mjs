import {maybe} from '@ryandur/sand';
import {functions, names} from '../syntax/index.mjs';

/**
 * @param {any} declaration
 * @return {any[]}
 */
const listedIn = declaration =>
  declaration.type === 'VariableDeclaration' ? declaration.declarations : [declaration];

/**
 * @param {any} declared
 * @return {boolean}
 */
const isFunction = ({type, init}) => functions.holds(maybe(init).orElse({type}));

/**
 * @param {any} declared
 * @return {boolean}
 */
const isComponent = declared => names.isPascalCase(declared.id.name) &&
  (isFunction(declared) || declared.id.typeAnnotation?.typeAnnotation.typeName?.name === 'FC');

/**
 * @param {any} program
 * @param {(declared: any) => boolean} wanted
 * @return {Set<string>}
 */
const namesIn = (program, wanted) => new Set(program.body
  .map(statement => maybe(statement.declaration).orElse(statement))
  .flatMap(listedIn)
  .filter(({id}) => id?.type === 'Identifier')
  .filter(wanted)
  .map(({id}) => id.name));

export const declarations = {listedIn, namesIn, isFunction, isComponent};
