import {MomentKey} from './calendar';

const inOrder = ['Structure', 'Presentation', 'Behavior'] as const;

export type Concern = typeof inOrder[number];

const moments: Record<Concern, readonly MomentKey[]> = {
  'Structure': ['firstWebProposal', 'firstBrowser', 'newsgroupPosts', 'htmlTwo', 'vendorTags', 'whatwgFounding', 'scriptComponents', 'htmlFive', 'serverRendering', 'platformControls'],
  'Presentation': ['cascadeDraft', 'vendorTags', 'cssOne', 'boxAcidTest', 'wiredRedesign', 'zenGarden', 'styleReset', 'cssTwoOne', 'scriptComponents', 'customProperties'],
  'Behavior': ['scriptingLanguage', 'ecmaScript', 'ajaxNaming', 'esFive', 'frameworks', 'scriptComponents', 'fluxPattern', 'serverRendering']
};

const ofMoment = (key: MomentKey): string =>
  inOrder.filter(concern => moments[concern].includes(key)).join(', ');

const idOf = (concern: Concern): string => concern.toLowerCase().split(' ').join('-');

export const concerns = {inOrder, moments, ofMoment, idOf};
