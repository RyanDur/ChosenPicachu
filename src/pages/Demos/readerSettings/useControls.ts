import {useDecodedSearchParams} from '@navigation/searchParams';
import {Placement, defaultPlacement} from '@banners';
import {
  Address, CheckWay, Connection, FoldMotion, FoldType, ParentPosition, PartsVisibility, Past,
  Position, readerSettings, RequestWay, Widths, NumberSet, World, ContextTrigger
} from './readerSettings';

export type Settings = Placement & {
  world: World;
  foldType: FoldType;
  foldMotion: FoldMotion;
  wears: ContextTrigger;
  parts: PartsVisibility;
  chosenPosition: Position;
  chosenParentPosition: ParentPosition;
  connection: Connection;
  checkWay: CheckWay;
  past: Past;
  requestWay: RequestWay;
  widths: Widths;
  numbers: NumberSet;
};

export type Controls = Settings & {change: (next: Partial<Settings>) => void};

const defaults: Address = {
  'demos-world': 'react',
  'demos-fold-type': 'exclusive',
  'demos-fold-motion': 'reveal',
  'demos-enter': defaultPlacement.enter,
  'demos-stack': defaultPlacement.stack,
  'demos-wears': 'nothing',
  'demos-parts': 'shown',
  'demos-second-position': 'static',
  'demos-parent-position': 'positioned',
  'demos-connection': 'open',
  'demos-checks': 'maybe',
  'demos-past': 'fetched',
  'demos-request': 'async-result',
  'demos-widths': 'sized',
  'demos-numbers': 'market'
};

const settingsFrom = (address: Address): Settings => ({
  world: address['demos-world'],
  foldType: address['demos-fold-type'],
  foldMotion: address['demos-fold-motion'],
  enter: address['demos-enter'],
  stack: address['demos-stack'],
  wears: address['demos-wears'],
  parts: address['demos-parts'],
  chosenPosition: address['demos-second-position'],
  chosenParentPosition: address['demos-parent-position'],
  connection: address['demos-connection'],
  checkWay: address['demos-checks'],
  past: address['demos-past'],
  requestWay: address['demos-request'],
  widths: address['demos-widths'],
  numbers: address['demos-numbers']
});

type WrittenAddress = {[K in keyof Address]: Address[K] | undefined};

const addressFrom = (settings: Partial<Settings>): WrittenAddress => ({
  'demos-world': settings.world,
  'demos-fold-type': settings.foldType,
  'demos-fold-motion': settings.foldMotion,
  'demos-enter': settings.enter,
  'demos-stack': settings.stack,
  'demos-wears': settings.wears,
  'demos-parts': settings.parts,
  'demos-second-position': settings.chosenPosition,
  'demos-parent-position': settings.chosenParentPosition,
  'demos-connection': settings.connection,
  'demos-checks': settings.checkWay,
  'demos-past': settings.past,
  'demos-request': settings.requestWay,
  'demos-widths': settings.widths,
  'demos-numbers': settings.numbers
});

export const useControls = (): Controls => {
  const {keep, ...address} = useDecodedSearchParams(readerSettings.decoders, defaults);
  return {...settingsFrom(address), change: next => keep(addressFrom(next))};
};
