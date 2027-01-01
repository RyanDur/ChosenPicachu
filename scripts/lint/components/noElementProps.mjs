import {empty, has} from '@ryandur/sand';

const elementTypes = new Set(['ReactNode', 'ReactElement', 'JSX.Element']);
const members = new Set(['TSPropertySignature', 'TSMethodSignature']);
const answer = ['returnType', 'typeAnnotation'];
const keysRead = {TSFunctionType: answer, TSMethodSignature: answer, TSIndexedAccessType: []};
const unread = new Set(['Pick', 'Omit', 'Dispatch']);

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
     * @param {any} type a props type, or a part of one
     * @param {any} member the prop or field it was reached through
     * @param {readonly any[]} passed the named types on the way to it, so one that names itself ends
     * @returns {readonly any[]} the members that hold an element
     */
    const holding = (type, member, passed) => {
      if (isNamed(type) && elementTypes.has(nameOf(type))) return [member].filter(has);
      const named = isNamed(type) ? typesByName.get(nameOf(type)) : undefined;
      const reached = empty(named) || passed.includes(named) ? [] : holding(named, member, [...passed, named]);
      const nearest = members.has(type.type) ? type : member;
      return [...reached, ...inside(type).flatMap(part => holding(part, nearest, passed))];
    };
    return {
      TSTypeAliasDeclaration: ({id, typeAnnotation}) => {
        typesByName.set(id.name, typeAnnotation);
        if (namesProps(id.name)) propsTypes.push(typeAnnotation);
      },
      TSTypeReference: reference => {
        if (nameOf(reference) === 'FC') propsTypes.push(...inside(reference));
      },
      'Program:exit': () => new Set(propsTypes.flatMap(type => holding(type, undefined, [])))
        .forEach(member => context.report({node: member, messageId: 'held', data: {name: source.getText(member.key)}}))
    };
  }
};
