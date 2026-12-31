import {empty} from '@ryandur/sand';
import {htmlClasses} from './htmlClasses.mjs';
import {looks} from './looks.mjs';

const classesGiven = {
  add: given => given,
  remove: given => given,
  toggle: ([name]) => [name]
};

const givenToClassList = ({callee, arguments: given}) =>
  callee.type === 'MemberExpression' && callee.object.property?.name === 'classList'
    ? classesGiven[callee.property.name]?.(given) ?? [] : [];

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
