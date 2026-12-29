import {actions} from '@components/store';
import {Source} from '@pages/Gallery/source';
import {museums} from '@pages/Gallery/museums/museums';
import {Availability} from '@pages/Gallery/museums/types';

export type MuseumsAvailability = Record<Source, Availability | 'unknown'>;

type MuseumAnswered = {readonly type: 'answered'; readonly museum: Source; readonly availability: Availability};

const noneAnswered: MuseumsAvailability = {
  [Source.AIC]: 'unknown',
  [Source.HARVARD]: 'unknown',
  [Source.VAM]: 'unknown',
  [Source.CLEVELAND]: 'unknown'
};

const change = actions.creatorsOf<MuseumAnswered>();

export const availability = {
  initial: noneAnswered,
  answered: change('answered'),
  reduce: (known: MuseumsAvailability, {museum, availability}: MuseumAnswered): MuseumsAvailability =>
    ({...known, [museum]: availability}),
  openMuseums: (known: MuseumsAvailability) => museums.all.filter(({param}) => known[param] === 'open'),
  allAnswered: (known: MuseumsAvailability): boolean => museums.all.every(({param}) => known[param] !== 'unknown')
};
