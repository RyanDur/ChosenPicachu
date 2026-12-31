import {Line, lines} from '@components/samples';

const order: Line[] = [
  lines.plain('const list = document.querySelector(\'ol\');'),
  lines.plain('let order = [\'A\', \'B\', \'C\'];')
];

const move: Line[] = [
  lines.plain('const move = (lifted, onto) => {'),
  lines.plain('  if (!order.includes(lifted)) return;'),
  lines.plain('  const rest = order.filter(name => name !== lifted);'),
  lines.plain('  order = [...rest.slice(0, order.indexOf(onto)), lifted, ...rest.slice(order.indexOf(onto))];'),
  lines.plain('  draw();'),
  lines.plain('};')
];

const newItem: Line[] = [
  lines.plain('  const item = document.createElement(\'li\');'),
  lines.plain('  item.draggable = true;'),
  lines.plain('  item.textContent = name;')
];

const hoverOpening: Line[] = [
  lines.plain('  item.ondragover = (event) => {'),
  lines.plain('    event.preventDefault();')
];

const dropOpening: Line[] = [
  lines.plain('  item.ondrop = (event) => {'),
  lines.plain('    event.preventDefault();')
];

const handlerClosing: Line[] = [lines.plain('  };')];

const leftBehindRule: Line[] = [lines.plain('.left-behind {'), lines.plain('  opacity: 0.1%;'), lines.plain('}')];

export const dragSamples = {order, move, newItem, hoverOpening, dropOpening, handlerClosing, leftBehindRule};
