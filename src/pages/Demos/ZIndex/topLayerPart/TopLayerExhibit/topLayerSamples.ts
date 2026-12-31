import {carve, Line, lines} from '@components/samples';
import sheet from './TopLayerExhibit.css?sample';

const markup = (listClasses: string): Line[] => [
  lines.plain('<section class="card one">'),
  ...lines.marked([
    lines.plain('  <button popovertarget="sort">'),
    lines.plain('    Sort by'),
    lines.plain('  </button>'),
    lines.plain(`  <ul id="sort" class="${listClasses}" popover>…</ul>`)
  ]),
  lines.plain('</section>'),
  lines.plain('<section class="card two">…</section>')
];

const markedRule = (selector: string): Line[] => lines.marked(lines.fromExhibit(carve.unit(sheet, selector)));

const ourRule = (selector: string): Line[] => [lines.plain('/* our rule */'), ...markedRule(selector)];

export const topLayerSamples = {
  markup,
  listRule: markedRule('.sort-list {'),
  topCornerRule: ourRule('.sort-list.top-corner {'),
  bottomMiddleRule: ourRule('.sort-list.bottom-middle {'),
  bottomCornerRule: ourRule('.sort-list.bottom-corner {'),
  cardOneRule: markedRule('.one {\n            position: relative')
};
