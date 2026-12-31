import {Line, lines} from '@components/samples';
import {dragSamples} from '../dragSamples';
import {ReorderTiming} from './reorderTimingSetting';

const liftedLines: Line[] = [lines.plain('let lifted;')];

const itemsOpeningLines: Line[] = [
  lines.blank,
  lines.plain('const itemFor = Object.fromEntries(order.map(name => {')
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

const dropMoveLines: Line[] = [lines.plain('    move(lifted, item.textContent);')];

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
    ...dragSamples.order, ...liftedLines, lines.blank, ...dragSamples.move, ...itemsOpeningLines,
    ...dragSamples.newItem, ...liftLines, ...releaseLines, ...dragSamples.hoverOpening, ...dragSamples.handlerClosing,
    ...lines.marked([...dragSamples.dropOpening, ...dropMoveLines, ...dragSamples.handlerClosing]),
    ...itemsClosingLines, ...drawingLines
  ],
  hover: [
    ...dragSamples.order, ...lines.marked(dragStateLines), lines.blank, ...dragSamples.move, ...itemsOpeningLines,
    ...dragSamples.newItem, ...lines.marked([...rememberingLiftLines, ...restoringReleaseLines]),
    ...dragSamples.hoverOpening, ...lines.marked(placeTradeLines), ...dragSamples.handlerClosing,
    ...dragSamples.dropOpening, ...dragSamples.handlerClosing, ...itemsClosingLines, ...drawingLines,
    ...lines.marked(listDropLines)
  ]
};
