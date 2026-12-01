import * as schema from 'schemawax';
import type {Align, Entrance, Side, Stack} from '@banners';
import {inOrder} from './in-order';

export type Pace = 'eager' | 'lazy';
export type Origin = 'keep' | 'hide';
export type Motion = 'animated' | 'static';
export type World = 'react' | 'vanilla';
export type Track = 'pointer' | 'keyboard';
export type FoldType = 'inclusive' | 'exclusive';
export type FoldMotion = 'reveal' | 'drawer' | 'static';
export type RaisedCard = typeof inOrder.raisedCards[number];
export type Worn = typeof inOrder.worn[number];
export type PartsShown = 'shown' | 'hidden';
export type Position = typeof inOrder.positions[number];
export type ParentPosition = typeof inOrder.parentPositions[number];
export type ChartKind = typeof inOrder.chartKinds[number];

export type Address = {
  'demos-pace': Pace;
  'demos-origin': Origin;
  'demos-motion': Motion;
  'demos-world': World;
  'demos-track': Track;
  'demos-fold-type': FoldType;
  'demos-fold-motion': FoldMotion;
  'demos-side': Side;
  'demos-align': Align;
  'demos-enter': Entrance;
  'demos-stack': Stack;
  'demos-wears': Worn;
  'demos-parts': PartsShown;
  'demos-builds': ChartKind;
  'demos-second-position': Position;
  'demos-parent-position': ParentPosition;
};

const decoders: {[K in keyof Address]: schema.Decoder<Address[K]>} = {
  'demos-pace': schema.literalUnion('eager', 'lazy'),
  'demos-origin': schema.literalUnion('keep', 'hide'),
  'demos-motion': schema.literalUnion('animated', 'static'),
  'demos-world': schema.literalUnion('react', 'vanilla'),
  'demos-track': schema.literalUnion('pointer', 'keyboard'),
  'demos-fold-type': schema.literalUnion('inclusive', 'exclusive'),
  'demos-fold-motion': schema.literalUnion('reveal', 'drawer', 'static'),
  'demos-side': schema.literalUnion('top', 'middle', 'bottom'),
  'demos-align': schema.literalUnion('left', 'center', 'right'),
  'demos-enter': schema.literalUnion('above', 'below', 'left', 'right'),
  'demos-stack': schema.literalUnion('down', 'up', 'left', 'right'),
  'demos-wears': schema.literalUnion(...inOrder.worn),
  'demos-parts': schema.literalUnion('shown', 'hidden'),
  'demos-builds': schema.literalUnion(...inOrder.chartKinds),
  'demos-second-position': schema.literalUnion(...inOrder.positions),
  'demos-parent-position': schema.literalUnion(...inOrder.parentPositions)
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
