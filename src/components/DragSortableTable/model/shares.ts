import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
const SLIMMEST = 5;

export type ColumnWidths = Readonly<Record<string, number>>;

const measuredWidths = (keys: readonly string[], table: HTMLTableElement): ColumnWidths => {
  const widths = [...table.querySelectorAll('thead th')].map(header => header.getBoundingClientRect().width);
  const total = widths.reduce((sum, width) => sum + width, 0);
  return keys.reduce<ColumnWidths>((measured, key, at) =>
    ({...measured, [key]: maybe(widths[at]).orElse(0) / (total || 1) * 100}), {});
};

const pixels = (length: string): number => parseFloat(length) || 0;

const controlsWidth = (header: Element): number => {
  const {borderInlineStartWidth, borderInlineEndWidth} = getComputedStyle(header);
  return [...header.querySelectorAll(':scope > button')].reduce((sum, control) => sum + control.getBoundingClientRect().width, 0) +
    pixels(borderInlineStartWidth) + pixels(borderInlineEndWidth);
};

const paddedWidth = (header: Element): number => {
  const {paddingInlineStart, paddingInlineEnd, borderInlineStartWidth, borderInlineEndWidth} = getComputedStyle(header);
  return pixels(paddingInlineStart) + pixels(paddingInlineEnd) + pixels(borderInlineStartWidth) +
    pixels(borderInlineEndWidth);
};

type HeaderRoom = {readonly controls: number; readonly padded: number};

const floorShare = ({controls, padded}: HeaderRoom, total: number): number =>
  Math.max(controls, padded) / (total || 1) * 100;

const measuredFloors = (keys: readonly string[], table: HTMLTableElement): ColumnWidths => {
  const headers = [...table.querySelectorAll('thead th')];
  const total = headers.reduce((sum, header) => sum + header.getBoundingClientRect().width, 0);
  return keys.reduce<ColumnWidths>((floors, key, at) => ({
    ...floors,
    [key]: maybe(headers[at])
      .map(header => floorShare({controls: controlsWidth(header), padded: paddedWidth(header)}, total))
      .orElse(0)
  }), {});
};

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

const soughtTrade = (grip: Grip, clientX: number, carried: number): {delta: number; carried: number} => {
  const share = sought(grip, clientX);
  return {delta: share - carried, carried: share};
};

const arrowTrades: Record<string, number> = {ArrowRight: step, ArrowLeft: -step};

type ArrowPress = {
  key: string; altKey: boolean; metaKey: boolean; ctrlKey: boolean;
  preventDefault: () => void; stopPropagation: () => void;
};

const leftToTheBrowser = ({altKey, metaKey, ctrlKey}: ArrowPress): boolean => altKey || metaKey || ctrlKey;

const resizeArrows = (trade: (delta: number) => void) =>
  (event: ArrowPress): void => {
    const delta = arrowTrades[event.key];
    if (has(delta) && not(leftToTheBrowser(event))) {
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

const lostHolder = <Holder>(holder: Maybe<Holder>, stillCaptured: (held: Holder) => boolean): Maybe<Holder> =>
  holder.mBind(held => stillCaptured(held) ? nothing() : some(held));

export const shares = {
  measuredWidths,
  measuredFloors,
  floorShare,
  traded,
  raisedToFloors,
  neighborOf,
  sought,
  width,
  wholePercent,
  resizeLabel,
  grippedAt,
  soughtTrade,
  resizeArrows,
  resizeArrowLifted,
  lostHolder
};
