import {actions} from '@components/store';
import {Museum} from '@components/museums/museum';
import {museums} from '@components/museums/museums';
import {Availability} from '@components/museums/answers';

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
