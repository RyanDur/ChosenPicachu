// vite.config.cjs reads this, and Vite says it will come to load its config through Node, which wants a file's ending
import {type Box, type Drawing, drawing, type Point} from './drawing.ts';

const boxLook = {outline: 'hollow drawn drawn-line', sheet: 'sheet-box hollow drawn'} as const;

type FileBox = Box & {readonly kind: keyof typeof boxLook};

const inset = 6;

const tokens = ['reset', 'colors', 'spacing', 'timing'] as const;
const vocabulary = [
  'button', 'typography', 'surface', 'drawing', 'placement', 'glide', 'tabs', 'loading', 'quotation', 'sample', 'chess'
] as const;
const parts = ['DraggableColumn.tsx', 'Headers.tsx', 'SortMenu.tsx', 'Row.tsx'] as const;
const ownSheets = ['Table.css', 'ColumnHeader.css'] as const;

type Column = {readonly x: number; readonly y: number; readonly width: number; readonly kind: FileBox['kind']};
type Arrow = {readonly strokes: readonly (readonly Point[])[]; readonly word: Point};

const row = (label: string, {x, y, width, kind}: Column, at: number): FileBox =>
  ({label, kind, x, y: y + at * 24, width, height: 18});
const column = (labels: readonly string[], placed: Column): FileBox[] =>
  labels.map((label, at) => row(label, placed, at));
const rowOf = <Label extends string>(labels: readonly Label[], label: Label, placed: Column): FileBox =>
  row(label, placed, labels.indexOf(label));

const tree = (x: number, y: number): {boxes: FileBox[]; folder: FileBox; surface: FileBox} => {
  const folder: FileBox = {label: 'src/styles', kind: 'outline', x, y, width: 210, height: 432};
  const words: Column = {x: x + 18, y: y + 162, width: 174, kind: 'outline'};
  return {
    boxes: [
      folder,
      {label: 'the reset and the tokens', kind: 'outline', x: x + 9, y: y + 24, width: 192, height: 114},
      ...column(tokens, {x: x + 18, y: y + 42, width: 174, kind: 'outline'}),
      {label: 'the vocabulary, by concern', kind: 'outline', x: x + 9, y: y + 144, width: 192, height: 282},
      ...column(vocabulary, words)
    ],
    folder,
    surface: rowOf(vocabulary, 'surface', words)
  };
};

type Component = {
  readonly boxes: FileBox[];
  readonly folder: FileBox;
  readonly sortMenu: FileBox;
  readonly ownSheet: FileBox;
};
const component = (x: number, y: number, besideEachOther: boolean): Component => {
  const folder: FileBox = {
    label: 'DragSortableTable', kind: 'outline', x, y, width: besideEachOther ? 288 : 222, height: besideEachOther ? 138 : 432
  };
  const files: Column = {x: x + 12, y: y + 24, width: 126, kind: 'outline'};
  const sheets: Column = besideEachOther
    ? {x: x + 150, y: y + 24, width: 126, kind: 'sheet'}
    : {x: x + 12, y: y + 138, width: 126, kind: 'sheet'};
  return {
    boxes: [
      folder,
      ...column(parts, files),
      ...column(ownSheets, sheets)
    ],
    folder,
    sortMenu: rowOf(parts, 'SortMenu.tsx', files),
    ownSheet: rowOf(ownSheets, 'Table.css', sheets)
  };
};

const wordIn = (surface: Box): Point => ({x: surface.x + surface.width - 66, y: surface.y + inset});
const rightMiddle = ({x, y, width, height}: Box): Point => ({x: x + width, y: y + height / 2});
const halfway = (from: number, to: number): number => (from + to) / 2;
const leftMiddle = ({x, y, height}: Box): Point => ({x, y: y + height / 2});

const styles = tree(6, 6);
const wideComponent = component(252, 6, false);
const wide: FileBox[] = [...styles.boxes, ...wideComponent.boxes];
const wideArrow: Arrow = {
  strokes: [[rightMiddle(styles.surface), leftMiddle(wideComponent.sortMenu)]],
  word: {x: 218, y: 204}
};
const stackedComponent = component(6, 450, true);
const stacked: FileBox[] = [...styles.boxes, ...stackedComponent.boxes];
const surfaceEdge = rightMiddle(styles.surface);
const sortMenuEdge = rightMiddle(stackedComponent.sortMenu);
const besideTheStyles = styles.folder.x + styles.folder.width + 10;
const betweenTheFolders = halfway(styles.folder.y + styles.folder.height, stackedComponent.folder.y);
const betweenTheColumns = halfway(sortMenuEdge.x, stackedComponent.ownSheet.x);
const corner: Point = {x: besideTheStyles, y: betweenTheFolders};
const stackedArrow: Arrow = {
  strokes: [
    [surfaceEdge, {x: besideTheStyles, y: surfaceEdge.y}, corner],
    [sortMenuEdge, {x: betweenTheColumns, y: sortMenuEdge.y}, {x: betweenTheColumns, y: betweenTheFolders}, corner]
  ],
  word: {x: besideTheStyles + inset, y: halfway(surfaceEdge.y, betweenTheFolders)}
};

const drawnBox = (box: FileBox): string =>
  drawing.rect(boxLook[box.kind], box) +
  drawing.caption(box.label, {x: box.x + inset, y: box.y + inset}) +
  (box.label === styles.surface.label ? drawing.caption('raised-card', wordIn(box)) : '');

const frame = (boxes: FileBox[], {strokes, word}: Arrow, siteStyle: string): string => drawing.framed('rule-location', drawing.sizeAround(boxes), siteStyle,
  boxes.map(drawnBox).join('') +
  strokes.map(points =>
    `<polyline class="drawn drawn-line hollow dashed-drawn" points="${points.map(({x, y}) => `${x},${y}`).join(' ')}"/>`).join('') +
  drawing.caption('wears', word));

export const ruleLocation: Drawing<'wide' | 'stacked'> = {
  sheet: 'src/pages/Practice/presentation/RuleLocationDrawing/RuleLocationDrawing.css',
  sizes: {wide: drawing.sizeAround(wide), stacked: drawing.sizeAround(stacked)},
  frames: siteStyle => ({wide: frame(wide, wideArrow, siteStyle), stacked: frame(stacked, stackedArrow, siteStyle)})
};
