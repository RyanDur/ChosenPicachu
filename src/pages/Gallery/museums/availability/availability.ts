import {actions} from '@components/store';
import {Museum} from '@pages/Gallery/museum';
import {museums} from '@pages/Gallery/museums/museums';
import {Availability} from '@pages/Gallery/museums/answers';

export type MuseumsAvailability = Record<Museum, Availability | 'unknown'>;

type MuseumAnswered = {readonly type: 'answered'; readonly museum: Museum; readonly availability: Availability};

const noneAnswered: MuseumsAvailability = {
  [Museum.AIC]: 'unknown',
  [Museum.HARVARD]: 'unknown',
  [Museum.VAM]: 'unknown',
  [Museum.CLEVELAND]: 'unknown'
};

const change = actions.creatorsOf<MuseumAnswered>();

export const availability = {
  initial: noneAnswered,
  answered: change('answered'),
  reduce: (known: MuseumsAvailability, {museum, availability}: MuseumAnswered): MuseumsAvailability =>
    ({...known, [museum]: availability}),
  openMuseums: (known: MuseumsAvailability) => museums.all.filter(({museum}) => known[museum] === 'open'),
  allAnswered: (known: MuseumsAvailability): boolean => museums.all.every(({museum}) => known[museum] !== 'unknown')
};
