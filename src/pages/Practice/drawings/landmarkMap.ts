import {has} from '@ryandur/sand';
// vite.config.cjs reads this, and Vite says it will come to load its config through Node, which wants a file's ending
import {type Box, type Drawing, drawing} from './drawing.ts';

const boxLook = {
  outline: 'hollow drawn drawn-line',
  landmark: 'landmark-box hollow drawn',
  lastLiveRegion: 'landmark-box paper-filled drawn dashed-drawn'
} as const;

type LandmarkBox = Box & {readonly kind: keyof typeof boxLook; readonly note?: string};

const inset = 9;

const wide: LandmarkBox[] = [
  {label: 'section · pages and feedback', kind: 'landmark', x: 6, y: 6, width: 180, height: 324},
  {label: 'nav · site', kind: 'landmark', x: 18, y: 33, width: 156, height: 219},
  {label: 'feedback', kind: 'outline', x: 18, y: 264, width: 156, height: 54},
  {label: 'header', kind: 'landmark', x: 195, y: 6, width: 279, height: 42},
  {label: 'main', kind: 'landmark', x: 195, y: 57, width: 279, height: 225},
  {label: 'nav · tabs', kind: 'outline', x: 207, y: 96, width: 255, height: 30, note: 'only where a page has tabs'},
  {label: 'footer', kind: 'landmark', x: 195, y: 291, width: 279, height: 39, note: 'only where a page has one'},
  {label: 'section · role alert · live region · last on the page', kind: 'lastLiveRegion', x: 186, y: 34, width: 282, height: 26}
];

const stacked: LandmarkBox[] = [
  {label: 'section · pages and feedback', kind: 'landmark', x: 6, y: 6, width: 288, height: 81},
  {label: 'nav · site', kind: 'landmark', x: 15, y: 39, width: 180, height: 39},
  {label: 'feedback', kind: 'outline', x: 204, y: 39, width: 81, height: 39},
  {label: 'header', kind: 'landmark', x: 6, y: 96, width: 288, height: 42},
  {label: 'main', kind: 'landmark', x: 6, y: 147, width: 288, height: 165},
  {label: 'nav · tabs', kind: 'outline', x: 15, y: 186, width: 270, height: 30, note: 'only where a page has tabs'},
  {label: 'footer', kind: 'landmark', x: 6, y: 321, width: 288, height: 39, note: 'only where a page has one'},
  {label: 'section · role alert · live region · last on the page', kind: 'lastLiveRegion', x: 12, y: 129, width: 282, height: 24}
];

const phone: LandmarkBox[] = [
  {label: 'section · pages and feedback', kind: 'landmark', x: 6, y: 6, width: 288, height: 99, note: 'shown at the foot'},
  {label: 'nav · site', kind: 'landmark', x: 15, y: 39, width: 180, height: 39, note: 'opens from Menu'},
  {label: 'feedback', kind: 'outline', x: 204, y: 39, width: 81, height: 39},
  {label: 'header', kind: 'landmark', x: 6, y: 135, width: 288, height: 42},
  {label: 'main', kind: 'landmark', x: 6, y: 186, width: 288, height: 165},
  {label: 'nav · tabs', kind: 'outline', x: 15, y: 225, width: 270, height: 30, note: 'on a page with tabs; shown at the foot'},
  {label: 'footer', kind: 'landmark', x: 6, y: 360, width: 288, height: 39, note: 'only where a page has one'},
  {label: 'section · role alert · live region · last on the page', kind: 'lastLiveRegion', x: 12, y: 168, width: 282, height: 24}
];

const drawnBox = (box: LandmarkBox): string =>
  drawing.rect(boxLook[box.kind], box) +
  drawing.caption(box.label, {x: box.x + inset, y: box.y + inset}) +
  (has(box.note) ? drawing.caption(box.note, {x: box.x, y: box.y + box.height + inset}) : '');

const sizes = {wide: {width: 480, height: 356}, stacked: {width: 300, height: 388}, phone: {width: 300, height: 427}};

export const landmarkMap: Drawing<'wide' | 'stacked' | 'phone'> = {
  sheet: 'src/pages/Practice/structure/LandmarkMap/LandmarkMap.css',
  sizes,
  frames: siteStyle => ({
    wide: drawing.framed('landmark-map', sizes.wide, siteStyle, wide.map(drawnBox).join('')),
    stacked: drawing.framed('landmark-map', sizes.stacked, siteStyle, stacked.map(drawnBox).join('')),
    phone: drawing.framed('landmark-map', sizes.phone, siteStyle, phone.map(drawnBox).join(''))
  })
};
