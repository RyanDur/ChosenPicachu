import {maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Travel, travels} from './travels';

const sides = ['top', 'right', 'bottom', 'left'] as const;

export type Side = typeof sides[number];

const landings = [
  'top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right'
] as const;

export type Landing = typeof landings[number];

const landingNames: Record<Landing, string> = {
  'top-left': 'at the top left corner',
  top: 'at the top edge',
  'top-right': 'at the top right corner',
  left: 'at the left edge',
  right: 'at the right edge',
  'bottom-left': 'at the bottom left corner',
  bottom: 'at the bottom edge',
  'bottom-right': 'at the bottom right corner'
};

const landingOr = (unchosen: string, lands?: Landing): string =>
  maybe(lands).map(landing => landingNames[landing]).orElse(unchosen);

const timings = ['before', 'with'] as const;

export type RoomTiming = typeof timings[number];

const decoders = {
  'demos-banner-from': schema.literalUnion(...sides),
  'demos-banner-goes': schema.literalUnion(...travels.all),
  'demos-banner-lands': schema.literalUnion(...landings),
  'demos-banner-room': schema.literalUnion(...timings)
};

export type SettingName = keyof typeof decoders;

const filledWith: Readonly<Record<SettingName, readonly (readonly [SettingName, string])[]>> = {
  'demos-banner-from': [],
  'demos-banner-goes': [],
  'demos-banner-lands': [],
  'demos-banner-room': [['demos-banner-from', 'top'], ['demos-banner-goes', 'down']]
};

const emptiedWith: Readonly<Record<SettingName, readonly SettingName[]>> = {
  'demos-banner-from': [],
  'demos-banner-goes': ['demos-banner-room'],
  'demos-banner-lands': [],
  'demos-banner-room': []
};

export type BannerSettings = {lands?: Landing; from?: Side; goes?: Travel; room?: RoomTiming};

export const bannerSettings = {sides, landings, landingNames, landingOr, timings, decoders, filledWith, emptiedWith};
