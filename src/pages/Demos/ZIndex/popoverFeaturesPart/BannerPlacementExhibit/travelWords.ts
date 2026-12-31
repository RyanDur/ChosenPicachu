import {maybe} from '@ryandur/sand';
import {Travel, travels} from './travels';

const names: Record<Travel, string> = {
  down: 'below',
  up: 'above',
  left: 'to the left',
  right: 'to the right'
};

const placedBeside = (travel: Travel): string =>
  travels.isSideways(travel) ? `${names[travel]} of` : names[travel];

const stacking = (goes?: Travel): string => maybe(goes)
  .map(travel => ` Each Save adds a banner ${placedBeside(travel)} the ones already up, until all four are.`).orElse('');

export const travelWords = {names, stacking};
