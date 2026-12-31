import {has, maybe} from '@ryandur/sand';
import {classes} from '@components';
import {Line, lines} from '@components/samples';
import {bannerClasses} from './bannerClasses';
import {BannerSettings} from './bannerSettings';
import {edgeBanners, Travel} from './edgeBanners';

const bannerTagLines = (settings: BannerSettings): Line[] => {
  const opening = lines.plain(`<p id="saved" class="${bannerClasses.single(settings)}" popover="manual">`);
  return has(settings.lands) || has(settings.from) ? lines.marked([opening]) : [opening];
};

const asWritten = (travel: Travel, first: Line[], later: Line[]): Line[] =>
  edgeBanners.newestFirst(travel) ? [...later, ...first] : [...first, ...later];

const bannerListLines = (settings: BannerSettings, travel: Travel): Line[] => lines.marked([
  lines.plain('<button popovertarget="banners" popovertargetaction="show">'),
  lines.plain('  Save'),
  lines.plain('</button>'),
  lines.plain(`<ul id="banners" class="${bannerClasses.list(settings, travel)}" popover="manual">`),
  ...asWritten(travel, [
    lines.plain(`  <li class="${bannerClasses.item(settings.from)}">`),
    lines.plain(`    <p class="${bannerClasses.fold(settings.room)}"><span>Saved. <button aria-label="dismiss Saved.">×</button></span></p>`),
    lines.plain('  </li>')
  ], [
    lines.plain(`  <li class="${bannerClasses.item(settings.from)}">…</li>`),
    lines.plain(`  <li class="${classes.of(bannerClasses.item(settings.from), 'closed')}" inert>…</li>`)
  ]),
  lines.plain('</ul>')
]);

const singleBannerLines = (settings: BannerSettings): Line[] => [
  lines.plain('<button popovertarget="saved" popovertargetaction="show">'),
  lines.plain('  Save'),
  lines.plain('</button>'),
  ...bannerTagLines(settings),
  lines.plain('  Saved.'),
  lines.plain('  <button popovertarget="saved" popovertargetaction="hide" aria-label="dismiss Saved.">'),
  lines.plain('    ×'),
  lines.plain('  </button>'),
  lines.plain('</p>')
];

const of = (settings: BannerSettings): Line[] =>
  maybe(settings.goes).either(travel => bannerListLines(settings, travel), () => singleBannerLines(settings));

export const bannerMarkup = {of};
