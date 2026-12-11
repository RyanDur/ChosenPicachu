import crossingSource from '../../crossing.ts?sample';
import dragSortSource from '../../drag-sort.ts?sample';
import slideStartsSource from '../../slide-starts.ts?sample';
import slideClassesSource from '../../slideClasses.ts?sample';
import itemSlideSource from '../../itemSlide.ts?sample';
import dropTargetSource from '../../items/dropTarget.ts?sample';
import gripSource from '../../items/Grip.tsx?sample';
import fadingCss from '../../fading.css?sample';
import sortableListCss from '../../sortable-list.css?sample';
import {Sample} from '../../../Recipe';

type Sources = {
  crossing: Sample; dragSort: Sample; slideStarts: Sample; slideClasses: Sample; itemSlide: Sample;
  dropTarget: Sample; grip: Sample; fadingCss: Sample; sortableListCss: Sample;
};

export const sources: Sources = {
  crossing: crossingSource, dragSort: dragSortSource, slideStarts: slideStartsSource, slideClasses: slideClassesSource,
  itemSlide: itemSlideSource,
  dropTarget: dropTargetSource, grip: gripSource, fadingCss, sortableListCss
};
