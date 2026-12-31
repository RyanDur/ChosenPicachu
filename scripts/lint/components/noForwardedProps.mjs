import {empty, has, not} from '@ryandur/sand';
import {functions} from '../syntax/index.mjs';
import {componentNames} from './componentNames.mjs';
import {propReads} from './propReads.mjs';

/**
 * @param {import('eslint').Scope.Variable} variable
 * @returns {any[]}
 */
const readsOf = variable =>
  variable.references.filter(reference => reference.isRead()).map(({identifier}) => identifier);

const isNamedMember = ({type, computed, property}) =>
  type === 'MemberExpression' && not(computed) && property.type === 'Identifier';

const propsOf = ({params: [first]}) => has(first) && first.type === 'AssignmentPattern' ? first.left : first;

/**
 * @param {any} definition
 * @returns {any} the property or the rest that gives it its name, past its default
 */
const pickedBy = ({parent}) => parent.type === 'AssignmentPattern' ? parent.parent : parent;

/** @type {import('eslint').Rule.RuleModule} */
export const noForwardedProps = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      forwarded: '{{name}} is received only to be given to another component; that component reads it from the address or from its context\'s hook',
      spread: '{{name}} is spread onto another component; each component reads what it needs from the address or from its context\'s hook',
      rest: 'the rest of the props, {{name}}, is spread onto a component inside; only a control that wraps one control spreads the rest onto the control it returns'
    }
  },
  create(context) {
    const source = context.sourceCode;
    /**
     * @param {any} node
     * @param {string} messageId
     * @param {string} name
     */
    const refuse = (node, messageId, name) => context.report({node, messageId, data: {name}});
    /**
     * @param {any} props the whole props, taken as one name
     * @param {any[]} reads
     * @param {any} declared the component
     */
    const judgeWhole = (props, reads, declared) => {
      if (reads.some(read => propReads.isSpreadInside(read, declared))) refuse(props, 'spread', props.name);
      const members = reads.map(read => read.parent).filter(isNamedMember);
      new Set(members.map(member => member.property.name)).forEach(name => {
        const ofThatName = members.filter(member => member.property.name === name);
        if (ofThatName.every(propReads.isForwarded)) refuse(ofThatName[0], 'forwarded', name);
      });
    };
    /**
     * @param {any} definition one name taken from the props
     * @param {any[]} reads
     * @param {any} declared the component
     */
    const judgePicked = (definition, reads, declared) => {
      const picked = pickedBy(definition);
      if (picked.parent !== propsOf(declared)) return;
      if (picked.type === 'RestElement' && reads.some(read => propReads.isSpreadInside(read, declared)))
        refuse(definition, 'rest', definition.name);
      if (picked.type === 'Property' && reads.every(propReads.isForwarded))
        refuse(definition, 'forwarded', source.getText(picked.key));
    };
    return functions.each(declared => {
      if (not(componentNames.isPascalCase(componentNames.declaredAs(declared)))) return;
      source.getDeclaredVariables(declared).forEach(variable => {
        const [definition] = variable.identifiers;
        const reads = readsOf(variable);
        if (empty(definition) || not(reads.length)) return;
        const judge = definition === propsOf(declared) ? judgeWhole : judgePicked;
        judge(definition, reads, declared);
      });
    });
  }
};
