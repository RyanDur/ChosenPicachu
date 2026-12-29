import {maybe} from '@ryandur/sand';
import {NotKept} from '../../keptGames';
import {OpenGame} from './openGame';

const reasons: Readonly<Record<NotKept, string>> = {
  blocked: 'This browser does not let this site keep games, so this one is gone when you leave it.',
  full: 'This browser has no more room, so moves from here on are not kept. You can play on.',
  removed: ''
};

const reasonsFromTheStart: typeof reasons = {
  ...reasons,
  full: 'This browser has no more room, so this game is not kept. You can play on.'
};

const said = (open: OpenGame, keptSoFar: boolean): string =>
  maybe(open.notKept).map(why => (keptSoFar ? reasons : reasonsFromTheStart)[why]).orElse('');

export const notKept = {
  said,
  heard: (open: OpenGame, keptSoFar: boolean): string => open.newlyNotKept ? said(open, keptSoFar) : ''
};
