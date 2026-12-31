import {Line, lines} from '@components/samples';
import {dragSamples} from '../dragSamples';

const drawOpeningLines: Line[] = [lines.plain('const draw = () => list.replaceChildren(...order.map(name => {')];

const liftLines: Line[] = lines.marked([
  lines.plain('  item.ondragstart = (event) => {'),
  lines.plain('    event.dataTransfer.setData(\'text/plain\', item.textContent);'),
  lines.plain('  };')
]);

const nameReadLines: Line[] = lines.marked([
  lines.plain('    const lifted = event.dataTransfer.getData(\'text/plain\');'),
  lines.plain('    move(lifted, item.textContent);')
]);

const drawClosingLines: Line[] = [
  lines.plain('  return item;'),
  lines.plain('}));')
];

const firstDrawLines: Line[] = [
  lines.blank,
  lines.plain('draw();')
];

const ignored: Line[] = [
  ...dragSamples.order, lines.blank, ...drawOpeningLines, ...dragSamples.newItem, ...dragSamples.hoverOpening,
  ...dragSamples.handlerClosing, ...dragSamples.dropOpening, ...dragSamples.handlerClosing, ...drawClosingLines,
  ...firstDrawLines
];

const moves: Line[] = [
  ...dragSamples.order, lines.blank, ...lines.marked(dragSamples.move), lines.blank, ...drawOpeningLines,
  ...dragSamples.newItem, ...liftLines, ...dragSamples.hoverOpening, ...dragSamples.handlerClosing,
  ...dragSamples.dropOpening, ...nameReadLines, ...dragSamples.handlerClosing, ...drawClosingLines, ...firstDrawLines
];

export const dropScripts = {ignored, moves};
