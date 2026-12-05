import {useSearchParamsObject} from '@navigation/search-params';
import {Placement, unplaced} from '@banners';
import {
  Address, ChartKind, Connection, FoldMotion, FoldType, Motion, Origin, ParentPosition, PartsShown, Past,
  Position, readerSettings, Track, Widths, NumbersShown, World, Worn
} from '../ReaderSettings';

export type {Motion, Origin};
export type Settings = Placement & {
  origin: Origin;
  motion: Motion;
  world: World;
  track: Track;
  foldType: FoldType;
  foldMotion: FoldMotion;
  wears: Worn;
  parts: PartsShown;
  builds: ChartKind;
  chosenPosition: Position;
  chosenParentPosition: ParentPosition;
  connection: Connection;
  past: Past;
  widths: Widths;
  numbers: NumbersShown;
};

export type Controls = Settings & {change: (next: Partial<Settings>) => void};

const defaults: Address = {
  'demos-origin': 'hide',
  'demos-motion': 'animated',
  'demos-world': 'react',
  'demos-track': 'pointer',
  'demos-fold-type': 'exclusive',
  'demos-fold-motion': 'reveal',
  'demos-enter': unplaced.enter,
  'demos-stack': unplaced.stack,
  'demos-wears': 'nothing',
  'demos-parts': 'shown',
  'demos-builds': 'price',
  'demos-second-position': 'static',
  'demos-parent-position': 'positioned',
  'demos-connection': 'open',
  'demos-past': 'fetched',
  'demos-widths': 'sized',
  'demos-numbers': 'market'
};

const settingsFrom = (address: Address): Settings => ({
  origin: address['demos-origin'],
  motion: address['demos-motion'],
  world: address['demos-world'],
  track: address['demos-track'],
  foldType: address['demos-fold-type'],
  foldMotion: address['demos-fold-motion'],
  enter: address['demos-enter'],
  stack: address['demos-stack'],
  wears: address['demos-wears'],
  parts: address['demos-parts'],
  builds: address['demos-builds'],
  chosenPosition: address['demos-second-position'],
  chosenParentPosition: address['demos-parent-position'],
  connection: address['demos-connection'],
  past: address['demos-past'],
  widths: address['demos-widths'],
  numbers: address['demos-numbers']
});

type EveryNameOf<T> = {[K in keyof T]: T[K] | undefined};

const addressFrom = (settings: Partial<Settings>): EveryNameOf<Address> => ({
  'demos-origin': settings.origin,
  'demos-motion': settings.motion,
  'demos-world': settings.world,
  'demos-track': settings.track,
  'demos-fold-type': settings.foldType,
  'demos-fold-motion': settings.foldMotion,
  'demos-enter': settings.enter,
  'demos-stack': settings.stack,
  'demos-wears': settings.wears,
  'demos-parts': settings.parts,
  'demos-builds': settings.builds,
  'demos-second-position': settings.chosenPosition,
  'demos-parent-position': settings.chosenParentPosition,
  'demos-connection': settings.connection,
  'demos-past': settings.past,
  'demos-widths': settings.widths,
  'demos-numbers': settings.numbers
});

export const useControls = (): Controls => {
  const {updateSearchParams, ...address} = useSearchParamsObject(readerSettings.decoders, defaults);
  return {...settingsFrom(address), change: next => updateSearchParams(addressFrom(next))};
};
