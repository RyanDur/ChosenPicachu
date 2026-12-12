import {has, maybe, Maybe, nothing, some} from '@ryandur/sand';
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

const roomiestBesides = (column: string, floors: ColumnWidths, widths: ColumnWidths): string => {
  const room = roomAbove(floors, widths);
  return Object.keys(widths)
    .filter(other => other !== column)
    .reduce((roomiest, other) => room(other) > room(roomiest) ? other : roomiest);
};

const raisedToFloors = (floors: ColumnWidths) => (widths: ColumnWidths): ColumnWidths =>
  Object.keys(widths).reduce((raised, column) => {
    const room = roomAbove(floors, raised);
    const giver = roomiestBesides(column, floors, raised);
    return room(column) < 0 && room(giver) > 0 ? traded(column, giver, -room(column), floors)(raised) : raised;
  }, widths);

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

const resizeArrows = (trade: (delta: number) => void) =>
  (event: {key: string; preventDefault: () => void; stopPropagation: () => void}): void => {
    const delta = arrowTrades[event.key];
    if (has(delta)) {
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

const namesHandleOf = (column: string) => (label: string): boolean =>
  label === resizeLabel(column, nothing()) || label.startsWith(`${resizeLabel(column, nothing())}, `);

const lostHolder = <Holder extends {readonly pointerId: number}>(
  holder: Maybe<Holder>,
  pointerId: number,
  stillCaptured: (held: Holder) => boolean
): Maybe<Holder> =>
  holder.mBind(held => held.pointerId === pointerId || stillCaptured(held) ? nothing() : some(held));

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
  namesHandleOf,
  grippedAt,
  soughtTrade,
  resizeArrows,
  resizeArrowLifted,
  lostHolder
};
