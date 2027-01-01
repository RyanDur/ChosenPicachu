import {empty, has} from '@ryandur/sand';

const elementTypes = new Set(['ReactNode', 'ReactElement', 'JSX.Element']);
const members = new Set(['TSPropertySignature', 'TSMethodSignature']);
const answer = ['returnType', 'typeAnnotation'];
const keysRead = {TSFunctionType: answer, TSMethodSignature: answer, TSIndexedAccessType: []};
const unread = new Set(['Pick', 'Omit', 'Dispatch']);
const recordTypes = new Set(['TSMappedType', 'TSIndexSignature']);

/** @type {(name: string) => boolean} */
const namesProps = name => name.endsWith('Props');

/** @type {import('eslint').Rule.RuleModule} */
export const noElementProps = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      held: '{{name}} holds an element, and an element is never a prop: take it as children, through PropsWithChildren, '
        + 'or type it as the words it holds (.claude/rules/components.md)'
    }
  },
  create(context) {
    const source = context.sourceCode;
    const typesByName = new Map();
    const propsTypes = [];
    const nameOf = ({typeName}) => source.getText(typeName).replace(/^React\./, '');
    const isNamed = ({type}) => type === 'TSTypeReference';
    const isRecord = type => recordTypes.has(type.type) || (isNamed(type) && nameOf(type) === 'Record');
    const isUnread = type => type.operator === 'keyof' || (isNamed(type) && unread.has(nameOf(type)));
    /**
     * @param {any} type
     * @returns {readonly any[]} the types it may hold: of a function its answer, and of an unread one none
     */
    const inside = type => {
      const keys = isUnread(type) ? [] : keysRead[type.type] ?? source.visitorKeys[type.type] ?? [];
      return keys.flatMap(key => type[key]).filter(part => typeof part?.type === 'string');
    };
    /**
     * @param {any} type
     * @param {any} member the prop or field it was reached through
     * @returns {any} the nearest prop or field, or the record when the props are one
     */
    const nearestTo = (type, member) => {
      if (members.has(type.type)) return type;
      return empty(member) && isRecord(type) ? type : member;
    };
    /**
     * @param {any} type a props type, or a part of one
     * @param {any} member the prop or field it was reached through
     * @param {readonly any[]} passed the named types on the way to it, so one that names itself ends
     * @returns {readonly any[]} the props, fields and records that hold an element
     */
    const holding = (type, member, passed) => {
      if (isNamed(type) && elementTypes.has(nameOf(type))) return [member].filter(has);
      const named = isNamed(type) ? typesByName.get(nameOf(type)) : undefined;
      const reached = empty(named) || passed.includes(named) ? [] : holding(named, member, [...passed, named]);
      return [...reached, ...inside(type).flatMap(part => holding(part, nearestTo(type, member), passed))];
    };
    const said = held => source.getText(members.has(held.type) ? held.key : held);
    return {
      TSTypeAliasDeclaration: ({id, typeAnnotation}) => {
        typesByName.set(id.name, typeAnnotation);
        if (namesProps(id.name)) propsTypes.push(typeAnnotation);
      },
      TSTypeReference: reference => {
        if (nameOf(reference) === 'FC') propsTypes.push(...inside(reference));
      },
      'Program:exit': () => new Set(propsTypes.flatMap(type => holding(type, undefined, [])))
        .forEach(held => context.report({node: held, messageId: 'held', data: {name: said(held)}}))
    };
  }
};
