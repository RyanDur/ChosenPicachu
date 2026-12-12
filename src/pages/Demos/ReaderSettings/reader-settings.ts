import * as schema from 'schemawax';
import type {Entrance, Stack} from '@banners';
import {inOrder} from './in-order';

export type World = 'react' | 'vanilla';
export type FoldType = 'inclusive' | 'exclusive';
export type FoldMotion = 'reveal' | 'drawer' | 'static';
export type RaisedCard = typeof inOrder.raisedCards[number];
export type Worn = typeof inOrder.worn[number];
export type PartsShown = 'shown' | 'hidden';
export type Connection = 'open' | 'closed';
export type ChecksWritten = 'maybe' | 'typescript-alone';
export type Past = 'fetched' | 'not-fetched';
export type RequestWritten = 'async-result' | 'typescript-alone';
export type Widths = 'sized' | 'dealt';
export type NumbersShown = 'market' | 'set-1' | 'set-2' | 'set-3';
export type Position = typeof inOrder.positions[number];
export type ParentPosition = typeof inOrder.parentPositions[number];
export type ChartKind = typeof inOrder.chartKinds[number];

export type Address = {
  'demos-world': World;
  'demos-fold-type': FoldType;
  'demos-fold-motion': FoldMotion;
  'demos-enter': Entrance;
  'demos-stack': Stack;
  'demos-wears': Worn;
  'demos-parts': PartsShown;
  'demos-builds': ChartKind;
  'demos-second-position': Position;
  'demos-parent-position': ParentPosition;
  'demos-connection': Connection;
  'demos-checks': ChecksWritten;
  'demos-past': Past;
  'demos-request': RequestWritten;
  'demos-widths': Widths;
  'demos-numbers': NumbersShown;
};

const decoders: {[K in keyof Address]: schema.Decoder<Address[K]>} = {
  'demos-world': schema.literalUnion('react', 'vanilla'),
  'demos-fold-type': schema.literalUnion('inclusive', 'exclusive'),
  'demos-fold-motion': schema.literalUnion('reveal', 'drawer', 'static'),
  'demos-enter': schema.literalUnion('above', 'below', 'left', 'right'),
  'demos-stack': schema.literalUnion('down', 'up', 'left', 'right'),
  'demos-wears': schema.literalUnion(...inOrder.worn),
  'demos-parts': schema.literalUnion('shown', 'hidden'),
  'demos-builds': schema.literalUnion(...inOrder.chartKinds),
  'demos-second-position': schema.literalUnion(...inOrder.positions),
  'demos-parent-position': schema.literalUnion(...inOrder.parentPositions),
  'demos-connection': schema.literalUnion('open', 'closed'),
  'demos-checks': schema.literalUnion('maybe', 'typescript-alone'),
  'demos-past': schema.literalUnion('fetched', 'not-fetched'),
  'demos-request': schema.literalUnion('async-result', 'typescript-alone'),
  'demos-widths': schema.literalUnion('sized', 'dealt'),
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
