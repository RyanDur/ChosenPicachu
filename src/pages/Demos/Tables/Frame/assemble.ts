import tableCss from '@components/DragSortableTable/Table.css?frame';
import headerCss from '@components/DragSortableTable/Header.css?frame';
import sortableCss from '@components/DragSortableTable/sortable.css?frame';
import rowGripCss from '@components/DragSortableTable/RowGrip.css?frame';
import motionCss from '@components/DragSortableTable/motion.css?frame';
import menuCss from '@components/Menu/Menu.css?frame';
import {Exchange} from '@pages/Demos/Market';
import aggregationsCss from '../Aggregations.css?frame';
import tickingCss from '../ticking.css?frame';
import frameJs from './Vanilla/frame.main.ts?frame';
import tableHtml from './table.html?raw';
import {Sheet, siteSheets} from '../../Stage';
import {frameScaffold} from './framed';

const sheets: Sheet[] = [
  ...siteSheets,
  {name: 'Table.css', css: tableCss},
  {name: 'Header.css', css: headerCss},
  {name: 'sortable.css', css: sortableCss},
  {name: 'RowGrip.css', css: rowGripCss},
  {name: 'motion.css', css: motionCss},
  {name: 'Menu.css', css: menuCss},
  {name: 'Aggregations.css', css: aggregationsCss},
  {name: 'ticking.css', css: tickingCss}
];

const assembled = (environment: Exchange): string => frameScaffold.document({
  title: 'the living table',
  sheets,
  html: tableHtml,
  script: {environment, module: frameJs}
});

type FrameAssembly = {
  sheets: Sheet[];
  document: (environment: Exchange) => string;
};

export const frameAssembly: FrameAssembly = {sheets, document: assembled};
