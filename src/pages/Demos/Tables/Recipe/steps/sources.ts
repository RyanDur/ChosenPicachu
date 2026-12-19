import surveySource from '@components/DragSortableTable/model/survey.ts?sample';
import arrowsSource from '@components/DragSortableTable/model/arrows.ts?sample';
import gripSource from '@components/DragSortableTable/RowGrip.tsx?sample';
import frameHtml from '../../Builds/ArrangedRowsTable/Vanilla/arranged-rows-table.html?sample';
import surfaceCss from '../../../../../styles/surface.css?sample';
import menuSource from '@components/DragSortableTable/SortMenu.tsx?sample';
import frameGrip from '../../Frame/Vanilla/table/grip.ts?sample';
import frameParts from '../../Frame/Vanilla/table/parts.ts?sample';

export const sources = {
  survey: surveySource,
  grip: gripSource,
  frameHtml,
  surfaceCss,
  arrows: arrowsSource,
  menu: menuSource,
  frameGrip,
  frameParts
};
