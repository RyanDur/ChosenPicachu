import {has, maybe, not} from '@ryandur/sand';
import {carve, Line, lines} from '@components/samples';
import {popoverDefaultRule} from '../../popoverDefaultRule';
import {BannerSettings, Landing, RoomTiming, Side} from './bannerSettings';
import {edgeBanners, Travel} from './edgeBanners';
import sheet from './BannerPlacementExhibit.css?sample';
import surfaceSheet from '../../../../../styles/surface.css?sample';
import timingCss from '../../../../../styles/timing.css?sample';

const bannerMarginRule: Line[] = lines.fromExhibit(carve.unit(sheet, '.saved {'));

const centeringRules: Line[] = [...popoverDefaultRule, lines.blank, ...bannerMarginRule];

const landingRule = (lands: Landing): Line[] => [
  lines.blank, ...lines.marked(lines.fromExhibit(carve.unit(sheet, `.lands-${lands} {`)))
];

const slideRules = (sliding: string) => (from: Side): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromExhibit([
    ...carve.unit(sheet, `${sliding} {`),
    ...carve.unit(sheet, `.from-${from} {`)
  ]))
];

const rightLandings: ReadonlySet<Landing> = new Set(['right', 'top-right', 'bottom-right']);

const wrapsInward = (travel: Travel, lands?: Landing): boolean =>
  not(edgeBanners.isSideways(travel)) && maybe(lands).either(landing => rightLandings.has(landing), () => false);

const bannerListRules = (lands?: Landing) => (travel: Travel): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromExhibit([
    ...carve.unit(sheet, '.saved:popover-open {'),
    ...carve.unit(sheet, `.goes-${travel}`),
    ...wrapsInward(travel, lands) ? carve.unit(sheet, ':is(.lands-right') : [],
    ...carve.unit(sheet, ':where(.goes-down'),
    ...carve.unit(sheet, '.banner-fold {'),
    ...carve.unit(sheet, '.banner-item.closed {'),
    ...carve.unit(sheet, ':not(:has(> .banner-item')
  ]))
];

const roomRules = (travel: Travel, from?: Side) => (room: RoomTiming): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromExhibit([
    ...carve.unit(sheet, ':where(.room-before, .room-with) {'),
    ...carve.unit(sheet, edgeBanners.isSideways(travel)
      ? ':where(.room-before, .room-with):where(.goes-right'
      : ':where(.room-before, .room-with):where(.goes-down'),
    ...carve.unit(sheet, ':where(.room-before, .room-with) .banner-item {'),
    ...edgeBanners.isSideways(travel) ? carve.unit(sheet, ':where(.room-before, .room-with):is(.goes-right') : [],
    ...has(from) ? carve.unit(sheet, `.room-${room} .sliding-item {`) : [],
    ...carve.unit(sheet, '@media (prefers-reduced-motion')
  ])),
  ...lines.marked(carve.unit(surfaceSheet, '.clipped-at-its-shadow {'))
];

const durationLines = ({from, goes}: BannerSettings): Line[] => has(from) || has(goes) ? [
  ...lines.marked([
    ...carve.between(timingCss, '--slide-duration:', '--slide-duration:'),
    ...has(goes) ? carve.between(timingCss, '--fold-duration:', '--fold-duration:') : []
  ]),
  lines.blank
] : [];

const of = (settings: BannerSettings): Line[] => {
  const {lands, from, goes, room} = settings;
  return [
    ...durationLines(settings),
    ...centeringRules,
    ...maybe(lands).map(landingRule).orElse([]),
    ...maybe(goes).map(bannerListRules(lands)).orElse([]),
    ...maybe(from).map(slideRules(has(goes) ? '.sliding-item' : '.slides')).orElse([]),
    ...maybe(goes).mBind(travel => maybe(room).map(roomRules(travel, from))).orElse([])
  ];
};

export const bannerRules = {of};
