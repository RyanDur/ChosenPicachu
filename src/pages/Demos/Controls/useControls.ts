import {useLocation} from 'react-router';
import {useDecodedSearchParams} from '@navigation/search-params';
import {Placement, unplaced} from '@banners';
import {
  Address, ChartKind, ChecksWritten, Connection, FoldMotion, FoldType, ParentPosition, PartsShown, Past,
  Position, readerSettings, RequestWritten, Widths, NumbersShown, World, Worn
} from '../ReaderSettings';
import {movers} from '../movers';

export type Settings = Placement & {
  world: World;
  foldType: FoldType;
  foldMotion: FoldMotion;
  wears: Worn;
  parts: PartsShown;
  builds: ChartKind;
  chosenPosition: Position;
  chosenParentPosition: ParentPosition;
  connection: Connection;
  checksWritten: ChecksWritten;
  past: Past;
  requestWritten: RequestWritten;
  widths: Widths;
  numbers: NumbersShown;
};

export type Controls = Settings & {change: (next: Partial<Settings>) => void};

const defaults: Address = {
  'demos-world': 'react',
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
  builds: address['demos-builds'],
  chosenPosition: address['demos-second-position'],
  chosenParentPosition: address['demos-parent-position'],
  connection: address['demos-connection'],
  checksWritten: address['demos-checks'],
  past: address['demos-past'],
  requestWritten: address['demos-request'],
  widths: address['demos-widths'],
  numbers: address['demos-numbers']
});

type EveryNameOf<T> = {[K in keyof T]: T[K] | undefined};

const addressFrom = (settings: Partial<Settings>): EveryNameOf<Address> => ({
  'demos-world': settings.world,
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
  'demos-checks': settings.checksWritten,
  'demos-past': settings.past,
  'demos-request': settings.requestWritten,
  'demos-widths': settings.widths,
  'demos-numbers': settings.numbers
});

export const useControls = (): Controls => {
  const {pathname} = useLocation();
  const implied = movers.reduce((choices, mover) => ({...choices, ...mover.choicesImpliedAt(pathname)}), defaults);
  const {keep, ...address} = useDecodedSearchParams(readerSettings.decoders, implied);
  // the router redraws in a transition unless told, and a link pressed before it ends would lose the choice
  return {...settingsFrom(address), change: next => keep(addressFrom(next), {flushSync: true})};
};
