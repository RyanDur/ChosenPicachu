import * as schema from 'schemawax';
import type {Entrance, Stack} from '@banners';
import {settingValues} from './settingValues';

export type World = 'react' | 'vanilla';
export type FoldType = typeof settingValues.foldTypes[number];
export type FoldMotion = 'reveal' | 'drawer' | 'static';
export type RaisedCard = typeof settingValues.raisedCards[number];
export type ContextTrigger = typeof settingValues.contextTriggers[number];
export type PartsVisibility = 'shown' | 'hidden';
export type Connection = 'open' | 'closed';
export type CheckWay = typeof settingValues.checkWays[number];
export type Past = 'fetched' | 'not-fetched';
export type RequestWay = typeof settingValues.requestWays[number];
export type Widths = typeof settingValues.widths[number];
export type NumberSet = 'market' | 'set-1' | 'set-2' | 'set-3';
export type Position = typeof settingValues.positions[number];
export type ParentPosition = typeof settingValues.parentPositions[number];

export type Address = {
  'demos-world': World;
  'demos-fold-type': FoldType;
  'demos-fold-motion': FoldMotion;
  'demos-enter': Entrance;
  'demos-stack': Stack;
  'demos-wears': ContextTrigger;
  'demos-parts': PartsVisibility;
  'demos-second-position': Position;
  'demos-parent-position': ParentPosition;
  'demos-connection': Connection;
  'demos-checks': CheckWay;
  'demos-past': Past;
  'demos-request': RequestWay;
  'demos-widths': Widths;
  'demos-numbers': NumberSet;
};

const decoders: {[K in keyof Address]: schema.Decoder<Address[K]>} = {
  'demos-world': schema.literalUnion('react', 'vanilla'),
  'demos-fold-type': schema.literalUnion(...settingValues.foldTypes),
  'demos-fold-motion': schema.literalUnion('reveal', 'drawer', 'static'),
  'demos-enter': schema.literalUnion('above', 'below', 'left', 'right'),
  'demos-stack': schema.literalUnion('down', 'up', 'left', 'right'),
  'demos-wears': schema.literalUnion(...settingValues.contextTriggers),
  'demos-parts': schema.literalUnion('shown', 'hidden'),
  'demos-second-position': schema.literalUnion(...settingValues.positions),
  'demos-parent-position': schema.literalUnion(...settingValues.parentPositions),
  'demos-connection': schema.literalUnion('open', 'closed'),
  'demos-checks': schema.literalUnion(...settingValues.checkWays),
  'demos-past': schema.literalUnion('fetched', 'not-fetched'),
  'demos-request': schema.literalUnion(...settingValues.requestWays),
  'demos-widths': schema.literalUnion(...settingValues.widths),
  'demos-numbers': schema.literalUnion('market', 'set-1', 'set-2', 'set-3')
};

const deskParam = 'demos-charts';

type ReaderSettings = {
  decoders: typeof decoders;
  deskParam: typeof deskParam;
};

export const readerSettings: ReaderSettings = {
  decoders,
  deskParam
};
