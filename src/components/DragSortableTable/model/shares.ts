import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {Modifiers, modifiers} from '@components/modifiers';
const SLIMMEST = 5;

export type ColumnWidths = Readonly<Record<string, number>>;

// scrollWidth rounds to the nearest pixel, so a laid-out name can need up to half a pixel more than it reports.
const withRoundingRoom = (width: number): number => width && width + 1;

type HeaderRoom = {readonly controlsWidth: number; readonly paddedWidth: number; readonly nameWidth: number};

const floorShare = (room: HeaderRoom, total: number): number =>
  Math.max(room.controlsWidth, room.paddedWidth + withRoundingRoom(room.nameWidth)) / (total || 1) * 100;

const floorOf = (floors: ColumnWidths, column: string): number => Math.max(SLIMMEST, maybe(floors[column]).orElse(0));

const traded = (column: string, neighbor: string, delta: number, floors: ColumnWidths) =>
  (previous: ColumnWidths): ColumnWidths => {
    const given = Math.min(
      Math.max(delta, floorOf(floors, column) - previous[column]),
      previous[neighbor] - floorOf(floors, neighbor)
    );
    return {...previous, [column]: previous[column] + given, [neighbor]: previous[neighbor] - given};
  };

const roomAbove = (floors: ColumnWidths, widths: ColumnWidths) => (column: string): number =>
  widths[column] - floorOf(floors, column);

const roomiestGiverBesides = (column: string, room: (column: string) => number, widths: ColumnWidths): Maybe<string> =>
  Object.keys(widths)
    .filter(other => other !== column && room(other) > 0)
    .reduce<Maybe<string>>(
      (roomiest, other) => some(roomiest.map(found => room(other) > room(found) ? other : found).orElse(other)),
      nothing());

const raisedToFloor = (floors: ColumnWidths) => (widths: ColumnWidths, column: string): ColumnWidths => {
  const room = roomAbove(floors, widths);
  return room(column) >= 0 ? widths : roomiestGiverBesides(column, room, widths)
    .map(giver => raisedToFloor(floors)(traded(column, giver, -room(column), floors)(widths), column))
    .orElse(widths);
};

const raisedToFloors = (floors: ColumnWidths) => (widths: ColumnWidths): ColumnWidths =>
  Object.keys(widths).reduce(raisedToFloor(floors), widths);

const neighborOf = (apportioned: readonly string[], key: string): string => {
  const index = apportioned.indexOf(key);
  return maybe(apportioned[index + 1]).orElse(apportioned[index - 1]);
};

const step = 2;

export type Grip = Readonly<{fromX: number; pxPerShare: number}>;

const sought = ({fromX, pxPerShare}: Grip, clientX: number): number => (clientX - fromX) / pxPerShare;

const width = (share: number): `${number}%` => `${share}%`;

// a share traded away and back, or measured from pixels, can land a float's hair off a half percent
const withoutFloatNoise = (share: number): number => Math.round(share * 1e9) / 1e9;

const wholePercent = (share: number): number => Math.round(withoutFloatNoise(share));

const resizeLabel = (column: string, share: Maybe<number>): string =>
  share.either(named => `resize ${column}, ${wholePercent(named)}%`, () => `resize ${column}`);

const grippedAt = (width: number, clientX: number): Maybe<Grip> => {
  const pxPerShare = width / 100;
  return pxPerShare ? some({fromX: clientX, pxPerShare}) : nothing();
};

const arrowTrades: Record<string, number> = {ArrowRight: step, ArrowLeft: -step};

type ArrowPress = Modifiers & {
  key: string;
  preventDefault: () => void; stopPropagation: () => void;
};

const resizeArrows = (trade: (delta: number) => void) =>
  (event: ArrowPress): void => {
    const delta = arrowTrades[event.key];
    if (has(delta) && not(modifiers.leftToTheBrowser(event))) {
      event.preventDefault();
      event.stopPropagation();
      trade(delta);
    }
  };

const resizeArrowLifted = (ended: () => void) =>
  ({key}: {key: string}): void => {
    if (has(arrowTrades[key])) {
      ended();
    }
  };

export const shares = {
  floorShare,
  traded,
  raisedToFloors,
  neighborOf,
  sought,
  width,
  wholePercent,
  resizeLabel,
  grippedAt,
  resizeArrows,
  resizeArrowLifted
};
