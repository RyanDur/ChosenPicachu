import {Line, lines} from '@components/samples';
import {dragSamples} from '../dragSamples';

const slideRules: Line[] = [
  ...dragSamples.leftBehindRule,
  lines.blank,
  ...lines.marked([
    lines.plain('@keyframes slide-in {'),
    lines.plain('  from {'),
    lines.plain('    transform: translateX(calc('),
    lines.plain('      var(--starts-places-right)'),
    lines.plain('      * (100% + var(--base))'),
    lines.plain('    ));'),
    lines.plain('  }'),
    lines.plain('}'),
    lines.blank,
    lines.plain('.sliding-in {'),
    lines.plain('  animation-name: slide-in;'),
    lines.plain('  animation-duration: 0.15s;'),
    lines.plain('  animation-timing-function: ease-out;'),
    lines.plain('}')
  ]),
  lines.blank,
  lines.plain('/* the site’s reset */'),
  lines.plain('@media (prefers-reduced-motion: reduce) {'),
  lines.plain('  * {'),
  lines.plain('    animation-duration: 0.01ms !important;'),
  lines.plain('    animation-iteration-count: 1 !important;'),
  lines.plain('  }'),
  lines.plain('}')
];

const jumpOnDrop: Line[] = [lines.plain('move(lifted, item.textContent);')];

const slideOnDrop: Line[] = [
  lines.plain('move(lifted, item.textContent);'),
  ...lines.marked([
    lines.plain('moved.forEach(({element, was, now}) => {'),
    lines.plain('  const from = was - now;'),
    lines.plain('  element.style.setProperty(\'--starts-places-right\', String(from));'),
    lines.plain('  element.classList.add(\'sliding-in\');'),
    lines.plain('  element.onanimationend = () => element.classList.remove(\'sliding-in\');'),
    lines.plain('});')
  ])
];

const jumpOnHover: Line[] = [
  lines.plain('if (past) {'),
  lines.plain('  move(lifted, item.textContent);'),
  lines.plain('}')
];

const slideOnHover: Line[] = [
  ...lines.marked([
    lines.plain('// made once, beside the list'), lines.plain('const sliding = new Set();'), lines.blank,
    lines.plain('// in ondragover: the held item, the crossed one and every item between'),
    lines.plain('const [first, last] = [order.indexOf(lifted), order.indexOf(item.textContent)].sort((a, b) => a - b);'),
    lines.plain('const inTheWay = order.slice(first, last + 1).map(name => itemFor[name]);'),
    lines.plain('if (past && !inTheWay.some(each => sliding.has(each))) {')
  ]),
  lines.plain('  move(lifted, item.textContent);'),
  ...lines.marked([
    lines.plain('  const from = neighborComesFirst ? -1 : 1;'),
    lines.plain('  item.style.setProperty(\'--starts-places-right\', String(from));'),
    lines.plain('  item.classList.add(\'sliding-in\');'),
    lines.plain('  sliding.add(item);')
  ]),
  lines.plain('}'),
  lines.blank,
  ...lines.marked([
    lines.plain('item.onanimationend = () => {'),
    lines.plain('  item.classList.remove(\'sliding-in\');'),
    lines.plain('  sliding.delete(item);'),
    lines.plain('};')
  ])
];

export const animationSamples = {slideRules, jumpOnDrop, slideOnDrop, jumpOnHover, slideOnHover};
