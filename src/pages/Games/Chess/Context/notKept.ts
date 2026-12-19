import {maybe} from '@ryandur/sand';
import {NotKept} from '../kept';
import {OpenGame} from './openGame';

const reasons: Readonly<Record<NotKept, string>> = {
  blocked: 'This browser does not let this site keep games, so this one is gone when you leave it.',
  full: 'This browser has no more room, so moves from here on are not kept. You can play on.'
};

const said = (open: OpenGame): string => maybe(open.notKept).map(why => reasons[why]).orElse('');

export const notKept = {
  said,
  heard: (open: OpenGame): string => open.newlyNotKept ? `. ${said(open)}` : ''
};
