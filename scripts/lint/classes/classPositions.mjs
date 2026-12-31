import {empty, maybe} from '@ryandur/sand';
import {htmlClasses} from './htmlClasses.mjs';
import {looks} from './looks.mjs';

/** @type {Map<string, (given: readonly any[]) => readonly any[]>} */
const classesGiven = new Map([
  ['add', given => given],
  ['remove', given => given],
  ['replace', given => given],
  ['toggle', ([name]) => [name]]
]);

const givenToClassList = ({callee, arguments: given}) =>
  callee.type === 'MemberExpression' && callee.object.property?.name === 'classList'
    ? maybe(classesGiven.get(callee.property.name)).map(classesIn => classesIn(given)).orElse([]) : [];

export const classPositions = visit => ({
  VariableDeclarator: node => {
    if (looks.isNamed(node)) visit(node.init);
  },
  JSXAttribute: ({name, value}) => {
    if (name.name !== 'className' || empty(value)) return;
    visit(value.type === 'JSXExpressionContainer' ? value.expression : value);
  },
  CallExpression: node => {
    if (htmlClasses.isMarked(node.callee)) visit(node.arguments[0]);
    givenToClassList(node).forEach(visit);
  }
});
