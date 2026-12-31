import {edgeBanners, Travel} from './edgeBanners';

const names: Record<Travel, string> = {
  down: 'below',
  up: 'above',
  left: 'to the left',
  right: 'to the right'
};

const placedBeside = (travel: Travel): string =>
  edgeBanners.isSideways(travel) ? `${names[travel]} of` : names[travel];

export const travelWords = {names, placedBeside};
