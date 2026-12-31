import {Line, lines} from '@components/samples';
import {ReorderTiming} from './reorderTimingSetting';

const orderLines: Line[] = [
  lines.plain('const list = document.querySelector(\'ol\');'),
  lines.plain('let order = [\'A\', \'B\', \'C\'];')
];

const liftedLines: Line[] = [lines.plain('let lifted;')];

const moveLines: Line[] = [
  lines.blank,
  lines.plain('const move = (lifted, onto) => {'),
  lines.plain('  if (!order.includes(lifted)) return;'),
  lines.plain('  const rest = order.filter(name => name !== lifted);'),
  lines.plain('  order = [...rest.slice(0, order.indexOf(onto)), lifted, ...rest.slice(order.indexOf(onto))];'),
  lines.plain('  draw();'),
  lines.plain('};')
];

const itemsOpeningLines: Line[] = [
  lines.blank,
  lines.plain('const itemFor = Object.fromEntries(order.map(name => {'),
  lines.plain('  const item = document.createElement(\'li\');'),
  lines.plain('  item.draggable = true;'),
  lines.plain('  item.textContent = name;')
];

const liftLines: Line[] = [
  lines.plain('  item.ondragstart = (event) => {'),
  lines.plain('    event.dataTransfer.setData(\'text/plain\', item.textContent);'),
  lines.plain('    lifted = item.textContent;'),
  lines.plain('  };')
];

const releaseLines: Line[] = [lines.plain('  item.ondragend = () => { lifted = undefined; };')];

const dragStateLines: Line[] = [
  lines.plain('let lifted;'),
  lines.plain('let orderAtStart;'),
  lines.plain('let dropped;')
];

const rememberingLiftLines: Line[] = [
  lines.plain('  item.ondragstart = (event) => {'),
  lines.plain('    event.dataTransfer.setData(\'text/plain\', item.textContent);'),
  lines.plain('    lifted = item.textContent;'),
  lines.plain('    orderAtStart = order;'),
  lines.plain('    dropped = false;'),
  lines.plain('  };')
];

const restoringReleaseLines: Line[] = [
  lines.plain('  item.ondragend = () => {'),
  lines.plain('    if (!dropped) {'),
  lines.plain('      order = orderAtStart;'),
  lines.plain('      draw();'),
  lines.plain('    }'),
  lines.plain('    lifted = undefined;'),
  lines.plain('  };')
];

const hoverOpeningLines: Line[] = [
  lines.plain('  item.ondragover = (event) => {'),
  lines.plain('    event.preventDefault();')
];

const placeTradeLines: Line[] = [
  lines.plain('    if (item.textContent === lifted) return;'),
  lines.plain('    const box = item.getBoundingClientRect();'),
  lines.plain('    const quarter = box.width / 4;'),
  lines.plain('    const neighborComesFirst = order.indexOf(item.textContent) < order.indexOf(lifted);'),
  lines.plain('    const past = neighborComesFirst'),
  lines.plain('      ? event.clientX < box.right - quarter'),
  lines.plain('      : event.clientX > box.left + quarter;'),
  lines.plain('    if (past) move(lifted, item.textContent);')
];

const hoverClosingLines: Line[] = [lines.plain('  };')];

const dropOpeningLines: Line[] = [
  lines.plain('  item.ondrop = (event) => {'),
  lines.plain('    event.preventDefault();')
];

const dropMoveLines: Line[] = [lines.plain('    move(lifted, item.textContent);')];

const dropClosingLines: Line[] = [lines.plain('  };')];

const listDropLines: Line[] = [
  lines.blank,
  lines.plain('list.ondragenter = (event) => event.preventDefault();'),
  lines.plain('list.ondragover = (event) => event.preventDefault();'),
  lines.plain('list.ondrop = (event) => {'),
  lines.plain('  event.preventDefault();'),
  lines.plain('  dropped = true;'),
  lines.plain('};')
];

const itemsClosingLines: Line[] = [
  lines.plain('  return [name, item];'),
  lines.plain('}));')
];

const drawingLines: Line[] = [
  lines.blank,
  lines.plain('const draw = () => list.replaceChildren(...order.map(name => itemFor[name]));'),
  lines.blank,
  lines.plain('draw();')
];

export const reorderScripts: Record<ReorderTiming, Line[]> = {
  drop: [
    ...orderLines, ...liftedLines, ...moveLines, ...itemsOpeningLines, ...liftLines, ...releaseLines,
    ...hoverOpeningLines, ...hoverClosingLines,
    ...lines.marked([...dropOpeningLines, ...dropMoveLines, ...dropClosingLines]), ...itemsClosingLines, ...drawingLines
  ],
  hover: [
    ...orderLines, ...lines.marked(dragStateLines), ...moveLines, ...itemsOpeningLines,
    ...lines.marked([...rememberingLiftLines, ...restoringReleaseLines]), ...hoverOpeningLines,
    ...lines.marked(placeTradeLines), ...hoverClosingLines, ...dropOpeningLines, ...dropClosingLines,
    ...itemsClosingLines, ...drawingLines, ...lines.marked(listDropLines)
  ]
};
