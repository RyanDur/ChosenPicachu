import {has} from '@ryandur/sand';

// vite.config.cjs loads this module with Node's require, which never reads Vite's aliases, so it imports nothing
// of the site's own

export type Size = {readonly width: number; readonly height: number};

type Drawing<Frame extends string> = {
  readonly sheet: string;
  readonly sizes: Readonly<Record<Frame, Size>>;
  readonly frames: (siteStyle: string) => Record<Frame, string>;
};

const boxLook = {
  outline: 'hollow drawn drawn-line',
  sheet: 'sheet-box hollow drawn',
  landmark: 'landmark-box hollow drawn',
  lastLiveRegion: 'landmark-box paper-filled drawn dashed-drawn'
} as const;

type Box = {
  readonly label: string;
  readonly kind: keyof typeof boxLook;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly note?: string;
};

type Point = {readonly x: number; readonly y: number};

const minifiedCss = (css: string): string => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};])\s*/g, '$1');

const caption = (words: string, {x, y}: Point): string =>
  `<text class="drawn-caption" x="${x}" y="${y}" dominant-baseline="hanging">${words}</text>`;

const rect = ({kind, x, y, width, height}: Box): string =>
  `<rect class="${boxLook[kind]}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;

// an image cannot read the page's style sheets
const framed = (drawing: string, size: Size, siteStyle: string, drawn: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="${drawing} ink-filled" viewBox="0 0 ${size.width} ${size.height}" width="${size.width}" height="${size.height}">` +
  `<style><![CDATA[${siteStyle}:root{--drawing-column:100vw;--drawn-width:${size.width}px;--largest-drawn-words:12px;}]]></style>` +
  drawn +
  '</svg>';

const margin = 6;

const sizeAround = (boxes: Box[]): Size => ({
  width: Math.max(...boxes.map(({x, width}) => x + width)) + margin,
  height: Math.max(...boxes.map(({y, height}) => y + height)) + margin
});

const ruleLocation = ((): Drawing<'wide' | 'stacked'> => {
  const inset = 6;

  const tokens = ['reset', 'colors', 'spacing', 'timing'] as const;
  const vocabulary = [
    'button', 'typography', 'surface', 'drawing', 'placement', 'glide', 'tabs', 'loading', 'quotation', 'sample', 'chess'
  ] as const;
  const parts = ['DraggableColumn.tsx', 'Headers.tsx', 'SortMenu.tsx', 'Row.tsx'] as const;
  const ownSheets = ['Table.css', 'ColumnHeader.css'] as const;

  type Column = {readonly x: number; readonly y: number; readonly width: number; readonly kind: Box['kind']};
  type Arrow = {readonly strokes: readonly (readonly Point[])[]; readonly word: Point};

  const row = (label: string, {x, y, width, kind}: Column, at: number): Box =>
    ({label, kind, x, y: y + at * 24, width, height: 18});
  const column = (labels: readonly string[], placed: Column): Box[] =>
    labels.map((label, at) => row(label, placed, at));
  const rowOf = <Label extends string>(labels: readonly Label[], label: Label, placed: Column): Box =>
    row(label, placed, labels.indexOf(label));

  const tree = (x: number, y: number): {boxes: Box[]; folder: Box; surface: Box} => {
    const folder: Box = {label: 'src/styles', kind: 'outline', x, y, width: 210, height: 432};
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

  type Component = {readonly boxes: Box[]; readonly folder: Box; readonly sortMenu: Box; readonly ownSheet: Box};
  const component = (x: number, y: number, besideEachOther: boolean): Component => {
    const folder: Box = {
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
  const wide: Box[] = [...styles.boxes, ...wideComponent.boxes];
  const wideArrow: Arrow = {
    strokes: [[rightMiddle(styles.surface), leftMiddle(wideComponent.sortMenu)]],
    word: {x: 218, y: 204}
  };
  const stackedComponent = component(6, 450, true);
  const stacked: Box[] = [...styles.boxes, ...stackedComponent.boxes];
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
    word: {x: besideTheStyles + inset, y: 340}
  };

  const drawnBox = (box: Box): string =>
    rect(box) +
    caption(box.label, {x: box.x + inset, y: box.y + inset}) +
    (box.label === styles.surface.label ? caption('raised-card', wordIn(box)) : '');

  const frame = (boxes: Box[], {strokes, word}: Arrow, siteStyle: string): string => framed('rule-location', sizeAround(boxes), siteStyle,
    boxes.map(drawnBox).join('') +
    strokes.map(points =>
      `<polyline class="drawn drawn-line hollow dashed-drawn" points="${points.map(({x, y}) => `${x},${y}`).join(' ')}"/>`).join('') +
    caption('wears', word));

  return {
    sheet: 'src/pages/Practice/presentation/RuleLocationDrawing/RuleLocationDrawing.css',
    sizes: {wide: sizeAround(wide), stacked: sizeAround(stacked)},
    frames: siteStyle => ({wide: frame(wide, wideArrow, siteStyle), stacked: frame(stacked, stackedArrow, siteStyle)})
  };
})();

const landmarkMap = ((): Drawing<'wide' | 'stacked' | 'phone'> => {
  const inset = 9;

  const wide: Box[] = [
    {label: 'section · pages and feedback', kind: 'landmark', x: 6, y: 6, width: 180, height: 324},
    {label: 'nav · site', kind: 'landmark', x: 18, y: 33, width: 156, height: 219},
    {label: 'feedback', kind: 'outline', x: 18, y: 264, width: 156, height: 54},
    {label: 'header', kind: 'landmark', x: 195, y: 6, width: 279, height: 42},
    {label: 'main', kind: 'landmark', x: 195, y: 57, width: 279, height: 225},
    {label: 'nav · tabs', kind: 'outline', x: 207, y: 96, width: 255, height: 30, note: 'only where a page has tabs'},
    {label: 'footer', kind: 'landmark', x: 195, y: 291, width: 279, height: 39, note: 'only where a page has one'},
    {label: 'section · role alert · live region · last on the page', kind: 'lastLiveRegion', x: 186, y: 34, width: 282, height: 26}
  ];

  const stacked: Box[] = [
    {label: 'section · pages and feedback', kind: 'landmark', x: 6, y: 6, width: 288, height: 81},
    {label: 'nav · site', kind: 'landmark', x: 15, y: 39, width: 180, height: 39},
    {label: 'feedback', kind: 'outline', x: 204, y: 39, width: 81, height: 39},
    {label: 'header', kind: 'landmark', x: 6, y: 96, width: 288, height: 42},
    {label: 'main', kind: 'landmark', x: 6, y: 147, width: 288, height: 165},
    {label: 'nav · tabs', kind: 'outline', x: 15, y: 186, width: 270, height: 30, note: 'only where a page has tabs'},
    {label: 'footer', kind: 'landmark', x: 6, y: 321, width: 288, height: 39, note: 'only where a page has one'},
    {label: 'section · role alert · live region · last on the page', kind: 'lastLiveRegion', x: 12, y: 129, width: 282, height: 24}
  ];

  const phone: Box[] = [
    {label: 'section · pages and feedback', kind: 'landmark', x: 6, y: 6, width: 288, height: 99, note: 'shown at the foot'},
    {label: 'nav · site', kind: 'landmark', x: 15, y: 39, width: 180, height: 39, note: 'opens from Menu'},
    {label: 'feedback', kind: 'outline', x: 204, y: 39, width: 81, height: 39},
    {label: 'header', kind: 'landmark', x: 6, y: 135, width: 288, height: 42},
    {label: 'main', kind: 'landmark', x: 6, y: 186, width: 288, height: 165},
    {label: 'nav · tabs', kind: 'outline', x: 15, y: 225, width: 270, height: 30, note: 'on a page with tabs; shown at the foot'},
    {label: 'footer', kind: 'landmark', x: 6, y: 360, width: 288, height: 39, note: 'only where a page has one'},
    {label: 'section · role alert · live region · last on the page', kind: 'lastLiveRegion', x: 12, y: 168, width: 282, height: 24}
  ];

  const drawnBox = (box: Box): string =>
    rect(box) +
    caption(box.label, {x: box.x + inset, y: box.y + inset}) +
    (has(box.note) ? caption(box.note, {x: box.x, y: box.y + box.height + inset}) : '');

  const sizes = {wide: {width: 480, height: 356}, stacked: {width: 300, height: 388}, phone: {width: 300, height: 427}};

  return {
    sheet: 'src/pages/Practice/structure/LandmarkMap/LandmarkMap.css',
    sizes,
    frames: siteStyle => ({
      wide: framed('landmark-map', sizes.wide, siteStyle, wide.map(drawnBox).join('')),
      stacked: framed('landmark-map', sizes.stacked, siteStyle, stacked.map(drawnBox).join('')),
      phone: framed('landmark-map', sizes.phone, siteStyle, phone.map(drawnBox).join(''))
    })
  };
})();

const byName = {'rule-location': ruleLocation, 'landmark-map': landmarkMap} as const;

export const practiceDrawings = {byName, minifiedCss};
