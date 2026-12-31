type Size = {readonly width: number; readonly height: number};

export type Drawing<Frame extends string> = {
  readonly sheet: string;
  readonly sizes: Readonly<Record<Frame, Size>>;
  readonly frames: (siteStyle: string) => Record<Frame, string>;
};

export type Box = {
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export type Point = {readonly x: number; readonly y: number};

const caption = (words: string, {x, y}: Point): string =>
  `<text class="drawn-caption" x="${x}" y="${y}" dominant-baseline="hanging">${words}</text>`;

const rect = (look: string, {x, y, width, height}: Box): string =>
  `<rect class="${look}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;

// an image cannot read the page's style sheets
const framed = (name: string, size: Size, siteStyle: string, drawn: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="${name} ink-filled" viewBox="0 0 ${size.width} ${size.height}" width="${size.width}" height="${size.height}">` +
  `<style><![CDATA[${siteStyle}:root{--drawing-column:100vw;--drawn-width:${size.width}px;--largest-drawn-words:12px;}]]></style>` +
  drawn +
  '</svg>';

const margin = 6;

const sizeAround = (boxes: readonly Box[]): Size => ({
  width: Math.max(...boxes.map(({x, width}) => x + width)) + margin,
  height: Math.max(...boxes.map(({y, height}) => y + height)) + margin
});

export const drawing = {caption, rect, framed, sizeAround};
