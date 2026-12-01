import {FC, MouseEvent, useId, useState} from 'react';
import * as schema from 'schemawax';
import {has, Maybe, maybe, not} from '@ryandur/sand';
import {classNames, useHydrated} from '@components';
import {useSearchParamsObject} from '@navigation/search-params';
import {carve, Line, lines, Snippet} from '../Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '../Exhibit';
import {DemoButton} from '@pages/Demos/DemoButton';
import {littleButtonLook} from './littleButtonLook';
import {TextOnThePage} from './TextOnThePage';
import {theBrowsersOwnRule} from './the-browsers-own-rule';
import sheet from './BannerAtTheWindowsEdge.css?sample';
import './ZIndexDemo.css';
import '../LittleWindow.css';
import './BannerAtTheWindowsEdge.css';

const sides = ['top', 'right', 'bottom', 'left'] as const;

type Side = typeof sides[number];

const directions = ['down', 'up', 'left', 'right'] as const;

type Direction = typeof directions[number];

const addedBesides: Record<Direction, string> = {
  down: 'below',
  up: 'above',
  left: 'to the left of',
  right: 'to the right of'
};

const directionNames: Record<Direction, string> = {
  down: 'below',
  up: 'above',
  left: 'to the left',
  right: 'to the right'
};

const news = ['Saved.', 'Copied.', 'Sent.', 'Synced.'] as const;

type News = typeof news[number];

const nextToOpen = (open: readonly News[]): Maybe<News> => {
  const last = Math.max(-1, ...open.map(item => news.indexOf(item)));
  const closed = news.filter(item => not(open.includes(item)));
  return maybe(closed.find(item => news.indexOf(item) > last)).or(() => maybe(closed[0]));
};

type Banner = {arrival: number; news: News; open: boolean};

const newestFirst: ReadonlySet<Direction> = new Set(['up', 'left']);

const openNews = (banners: readonly Banner[]): readonly News[] =>
  banners.filter(banner => banner.open).map(banner => banner.news);

const nextArrival = (banners: readonly Banner[]): number => Math.max(-1, ...banners.map(banner => banner.arrival)) + 1;

const atTheNewestEnd = (direction: Direction, banners: readonly Banner[], opening: Banner): readonly Banner[] =>
  newestFirst.has(direction) ? [opening, ...banners] : [...banners, opening];

const withTheNext = (direction: Direction) => (banners: readonly Banner[]): readonly Banner[] =>
  nextToOpen(openNews(banners))
    .map(opening => atTheNewestEnd(direction, banners.filter(banner => banner.news !== opening),
      {arrival: nextArrival(banners), news: opening, open: true}))
    .orElse(banners);

const closing = (closed: Banner) => (banners: readonly Banner[]): readonly Banner[] =>
  banners.map(banner => banner.arrival === closed.arrival ? {...banner, open: false} : banner);

const isOpen = (banner: Banner): boolean => banner.open;

const nextOpen = (banners: readonly Banner[], closing: Banner): Maybe<number> => {
  const at = banners.indexOf(closing);
  return maybe(banners.slice(at + 1).find(isOpen)).or(() => maybe(banners.slice(0, at).reverse().find(isOpen)))
    .map(banner => banners.indexOf(banner));
};

const focusAfterClosing = (banners: readonly Banner[], closing: Banner) =>
  ({currentTarget}: MouseEvent<HTMLButtonElement>): void => {
    maybe(currentTarget.closest('ul')).mBind(list => nextOpen(banners, closing)
      .mBind(at => maybe(list.children[at]).mBind(listItem => maybe(listItem.querySelector('button'))))
      .or(() => maybe(list.parentElement)
        .mBind(card => maybe(card.querySelector<HTMLButtonElement>('[popovertarget]')))))
      .map(next => next.focus());
  };

const bannerLook = 'wrapping-row plan-mint hairline-outline rounded-corners lifted caption';

const landings = [
  'top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right'
] as const;

type Landing = typeof landings[number];

const landingNames: Record<Landing, string> = {
  'top-left': 'at the top left corner',
  top: 'at the top edge',
  'top-right': 'at the top right corner',
  left: 'at the left edge',
  right: 'at the right edge',
  'bottom-left': 'at the bottom left corner',
  bottom: 'at the bottom edge',
  'bottom-right': 'at the bottom right corner'
};

type Place = {name: string; landing?: Landing};

const places: readonly Place[] = [
  ...landings.slice(0, 4).map(landing => ({name: landingNames[landing], landing})),
  {name: 'in the middle'},
  ...landings.slice(4).map(landing => ({name: landingNames[landing], landing}))
];

const choiceLook = 'button card hairline-outline rounded-corners paragraph attentive reachable pressed-filled ink';

const theSettings = {
  'demos-banner-from': schema.literalUnion(...sides),
  'demos-banner-goes': schema.literalUnion(...directions),
  'demos-banner-lands': schema.literalUnion(...landings)
};

const ComesFrom: FC = () => {
  const {'demos-banner-from': from, updateSearchParams, removeSearchParams} = useSearchParamsObject(theSettings);
  const hydrated = useHydrated();
  return <fieldset className="choices borderless">
    <legend className="choices-label caption uppercase">It comes from the</legend>
    {sides.map(side => <DemoButton type="button" key={side} aria-pressed={from === side} disabled={not(hydrated)}
      className={choiceLook} onClick={() => from === side
        ? removeSearchParams(['demos-banner-from'])
        : updateSearchParams({'demos-banner-from': side})}>
      {side}
    </DemoButton>)}
  </fieldset>;
};

const NewBannerGoes: FC = () => {
  const {'demos-banner-goes': goes, updateSearchParams, removeSearchParams} = useSearchParamsObject(theSettings);
  const hydrated = useHydrated();
  return <fieldset className="choices borderless">
    <legend className="choices-label caption uppercase">A new banner goes</legend>
    {directions.map(direction => <DemoButton type="button" key={direction} aria-pressed={goes === direction}
      disabled={not(hydrated)} className={choiceLook} onClick={() => goes === direction
        ? removeSearchParams(['demos-banner-goes'])
        : updateSearchParams({'demos-banner-goes': direction})}>
      {directionNames[direction]}
    </DemoButton>)}
  </fieldset>;
};

type Settings = {lands?: Landing; from?: Side; goes?: Direction};

const placedClasses = (lands?: Landing): string => classNames('saved', has(lands) && `lands-${lands}`);

const bannerClasses = ({lands, from}: Settings): string =>
  classNames(placedClasses(lands), has(from) && `slides from-${from}`);

const listClasses = ({lands, from}: Settings, direction: Direction): string =>
  classNames(placedClasses(lands), has(from) && `from-${from}`, `goes-${direction}`);

const itemClasses = (from?: Side): string => classNames('banner-item', has(from) && 'sliding-item');

const theBanner = (settings: Settings): Line[] => {
  const opening = lines.plain(`<p id="saved" class="${bannerClasses(settings)}" popover="manual">`);
  return has(settings.lands) || has(settings.from) ? lines.marked([opening]) : [opening];
};

const asWritten = (direction: Direction, first: Line[], later: Line[]): Line[] =>
  newestFirst.has(direction) ? [...later, ...first] : [...first, ...later];

const theList = (settings: Settings, direction: Direction): Line[] => [
  lines.plain('<button popovertarget="banners" popovertargetaction="show">'),
  lines.plain('  Save'),
  lines.plain('</button>'),
  ...lines.marked([
    lines.plain(`<ul id="banners" class="${listClasses(settings, direction)}" popover="manual">`),
    ...asWritten(direction, [
      lines.plain(`  <li class="${itemClasses(settings.from)}">`),
      lines.plain('    <p>Saved. <button aria-label="dismiss Saved.">×</button></p>'),
      lines.plain('  </li>')
    ], [lines.plain(`  <li class="${itemClasses(settings.from)}">…</li>`)]),
    lines.plain('</ul>')
  ])
];

const theSingleBanner = (settings: Settings): Line[] => [
  lines.plain('<button popovertarget="saved" popovertargetaction="show">'),
  lines.plain('  Save'),
  lines.plain('</button>'),
  ...theBanner(settings),
  lines.plain('  Saved.'),
  lines.plain('  <button popovertarget="saved" popovertargetaction="hide" aria-label="dismiss Saved.">'),
  lines.plain('    ×'),
  lines.plain('  </button>'),
  lines.plain('</p>')
];

const markup = (settings: Settings): Line[] =>
  maybe(settings.goes).either(direction => theList(settings, direction), () => theSingleBanner(settings));

const theBannersMargin: Line[] = lines.fromTheExhibit(carve.unit(sheet, '.saved {'));

const theCentering: Line[] = [...theBrowsersOwnRule, lines.blank, ...theBannersMargin];

const theLanding = (lands: Landing): Line[] => [
  lines.blank, ...lines.marked(lines.fromTheExhibit(carve.unit(sheet, `.lands-${lands} {`)))
];

const theSlide = (sliding: string) => (from: Side): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromTheExhibit([
    ...carve.unit(sheet, `${sliding} {`),
    ...carve.unit(sheet, `.from-${from} {`)
  ]))
];

const theListsRules = (direction: Direction): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromTheExhibit([
    ...carve.unit(sheet, '.saved:popover-open {'),
    ...carve.unit(sheet, `.goes-${direction} {`),
    ...carve.unit(sheet, ':where(.goes-down'),
    ...carve.unit(sheet, '.banner-item.closed {')
  ]))
];

const theRules = ({lands, from, goes}: Settings): Line[] => [
  ...theCentering,
  ...maybe(lands).map(theLanding).orElse([]),
  ...maybe(goes).map(theListsRules).orElse([]),
  ...maybe(from).map(theSlide(has(goes) ? '.sliding-item' : '.slides')).orElse([])
];

export const BannerAtTheWindowsEdge: FC = () => {
  const {
    'demos-banner-from': from, 'demos-banner-lands': lands, 'demos-banner-goes': goes, updateSearchParams,
    removeSearchParams
  } = useSearchParamsObject(theSettings);
  const [banners, setBanners] = useState<readonly Banner[]>([]);
  if (not(has(goes)) && has(banners)) setBanners([]);
  const landingName = maybe(lands).map(landing => landingNames[landing]);
  const bannerId = useId();
  const hydrated = useHydrated();

  return <Exhibit name="The banner, at the window’s edge">
    <figure className="banner-at-the-windows-edge field">
      <p className="paragraph">A banner is a short message that opens over the page and waits for its reader to close
        it. We write it after the button that raises it.</p>
      <p className="paragraph">Three settings follow. Until we choose, the banner opens in the middle of the window,
        and no setting adds a line to the code under it. Press a chosen edge, corner, side or direction again to undo
        it.</p>
      <fieldset className="lands borderless">
        <legend className="lands-label caption uppercase">It lands</legend>
        {places.map(({name, landing}) => <DemoButton type="button" key={name} aria-label={name}
          aria-pressed={lands === landing} disabled={not(hydrated)}
          className="lands-cell card hairline-outline pressed-filled ink attentive reachable"
          onClick={() => maybe(landing).either(
            chosen => chosen === lands
              ? removeSearchParams(['demos-banner-lands'])
              : updateSearchParams({'demos-banner-lands': chosen}),
            () => maybe(lands).map(() => removeSearchParams(['demos-banner-lands'])))}/>)}
        <output className="lands-name caption">{landingName.orElse('')}</output>
      </fieldset>
      <ComesFrom/>
      <NewBannerGoes/>
      <section className="little-window card hairline-outline rounded-corners">
        <p className="little-bar caption uppercase field hairline-rule-below">The window · press Save and ×</p>
        <section className="little-view">
          <section className="little-page tab-stops focus-ringed" aria-label="The banner’s little page" tabIndex={0}>
            <TextOnThePage/>
            <section className="words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
              <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="show"
                onClick={() => maybe(goes).map(direction => setBanners(withTheNext(direction)))}
                className={littleButtonLook}>Save</DemoButton>
              <p className="paragraph">Card one</p>
              {maybe(goes).either(direction => <ul id={bannerId} popover="manual"
                className={classNames(listClasses({lands, from}, direction), 'unfilled')}>
                {banners.map(banner => <li key={banner.arrival} inert={not(banner.open)}
                  className={classNames(itemClasses(from), not(banner.open) && 'closed')}>
                  <p className={bannerLook}>
                    <span>{banner.news}</span>
                    <DemoButton type="button" aria-label={`dismiss ${banner.news}`} className={littleButtonLook}
                      onClick={event => {
                        focusAfterClosing(banners, banner)(event);
                        setBanners(closing(banner));
                      }}>×</DemoButton>
                  </p>
                </li>)}
              </ul>, () => <p id={bannerId} popover="manual" className={classNames(bannerClasses({lands, from}), bannerLook)}>
                <span>Saved.</span>
                <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="hide" aria-label="dismiss Saved."
                  className={littleButtonLook}>×</DemoButton>
              </p>)}
            </section>
            <section className="words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
              <p className="paragraph">Card two</p>
              <DemoButton type="button" className={littleButtonLook}>Open</DemoButton>
            </section>
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup({lands, from, goes})}/>
        <Snippet label="CSS" lines={theRules({lands, from, goes})}/>
      </section>
      <Verdict aria-label="what the banner did">The banner
        opens {landingName.orElse('in the middle')} of the window{has(from) &&
        <span className="when-motion-allowed">, sliding in from the {from}</span>}, and stays until we press ×.{maybe(goes)
        .map(direction => ` Each Save adds a banner ${addedBesides[direction]} the ones already up.`).orElse('')}</Verdict>
      <p className="paragraph"><code className="monospaced">popover="manual"</code> makes a popover that stays open
        until we close it. A plain popover closes when we click outside it or press Escape, which suits a menu. A banner
        has to wait for its reader.</p>
      <p className="paragraph">As with the menu, this site’s reset takes away the browser’s centering, so the banner
        gets margin: auto back.</p>
      {has(lands) && <ResultLine label="Where it lands:">we write over the banner’s own margin: auto. A side with the
        site’s 16px gap, var(--base-x-2), holds the banner near that edge, and a side with auto gives way. The banner
        needs no anchor, because it belongs to the window and not to its button. On a phone, the site lifts the bottom
        places above its own bars.</ResultLine>}
      {has(from) && <ResultLine label="Where it comes from:">a closed banner is not drawn at all, so it has no place to slide from.
        translate gives it one outside the window: 100vh is the window’s height and 100vw is its width.
        @starting-style says where an arriving banner starts, since it has no earlier style to start
        from. {maybe(goes).either(() => 'The panel stays in the top layer and never slides. Each item slides in and '
          + 'out on its own.', () => 'Leaving, it would drop out of the top layer at once, so transition-property holds '
          + 'display and overlay, with allow-discrete, until the slide out ends, where the browser supports overlay.')}
      </ResultLine>}
      {has(goes) && <ResultLine label="More than one:">the popover becomes a panel, and each banner is an item in its
        list. Save’s popovertarget shows the panel, and script opens an item. When we press ×, script gives that
        item the class closed.
        The style sheet hides it with display: none, and allow-discrete makes that wait until any slide has
        ended.</ResultLine>}
      {has(from) &&
        <ResultLine label="For a reader who asks for less motion:">inside @media (prefers-reduced-motion: reduce) we set
          the durations to 0s, and the banner opens in place.</ResultLine>}
      <ResultLine label="For a screen reader:">showing a popover announces nothing, so the site’s banner panel is also
        an alert, and a screen reader reads out the news it holds.</ResultLine>
      {maybe(goes).either(
        () => <ResultLine label="Tab order:">the little page, Save, then the × of each open banner, then Open. The
          banners sit after their button in the code.</ResultLine>,
        () => <ResultLine label="Tab order:">the little page, Save, then the banner’s × while it is open, then Open. The
          banner sits after its button in the code.</ResultLine>)}
      <ResultLine label="Compared with:">nothing. The top layer is above every stacking context on the page.</ResultLine>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The banner, at the window’s edge.</strong> Three settings, each empty to start with:
      where the banner lands, where it comes from, and where a new banner goes.
    </ExhibitFoot>
  </Exhibit>;
};
