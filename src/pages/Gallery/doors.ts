import {actions} from '@components/store';
import {Source} from '@pages/Gallery/source';
import {Door, museums} from '@pages/Gallery/museums';

export type Doors = Record<Source, Door | 'unknown'>;

type DoorAnswered = {readonly type: 'answered'; readonly museum: Source; readonly door: Door};

const noneAnswered: Doors = {
  [Source.AIC]: 'unknown',
  [Source.HARVARD]: 'unknown',
  [Source.VAM]: 'unknown',
  [Source.CLEVELAND]: 'unknown'
};

const change = actions.creatorsOf<DoorAnswered>();

export const doors = {
  initial: noneAnswered,
  answered: change('answered'),
  reduce: (known: Doors, {museum, door}: DoorAnswered): Doors => ({...known, [museum]: door}),
  openIn: (known: Doors) => museums.all.filter(({param}) => known[param] === 'open')
};
