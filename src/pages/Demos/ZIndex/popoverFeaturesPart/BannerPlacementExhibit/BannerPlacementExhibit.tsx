import {FC, MouseEvent, PropsWithChildren, ReactElement, useId, useReducer} from 'react';
import {flushSync} from 'react-dom';
import * as schema from 'schemawax';
import {has, maybe, not} from '@ryandur/sand';
import {classes, useHydration} from '@components';
import {popovers} from '@page/popoverClosing';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {carve, Line, lines, Snippet} from '@components/samples';
import {Exhibit, ResultLine, ResultNote} from '../../../Exhibit';
import {DemoButton} from '@pages/Demos/DemoButton';
import {popoverDefaultRule} from '../../popoverDefaultRule';
import {EdgeBanner, edgeBanners, Travel} from './edgeBanners';
import {edgeBannerChange} from './edgeBannerChange';
import sheet from './BannerPlacementExhibit.css?sample';
import surfaceSheet from '../../../../../styles/surface.css?sample';
import timingCss from '../../../../../styles/timing.css?sample';
import '../../ZIndex.css';
import '../../../LittleWindow.css';
import '../../LittlePage.css';
import './BannerPlacementExhibit.css';
import '@pages/Demos/LittleButton.css';

const sides = ['top', 'right', 'bottom', 'left'] as const;

type Side = typeof sides[number];

const travelNames: Record<Travel, string> = {
  down: 'below',
  up: 'above',
  left: 'to the left',
  right: 'to the right'
};

const sideways: ReadonlySet<Travel> = new Set(['left', 'right']);

const placedBeside = (travel: Travel): string =>
  sideways.has(travel) ? `${travelNames[travel]} of` : travelNames[travel];

const singleBannerOpen = ({currentTarget}: MouseEvent<HTMLButtonElement>, banners: readonly EdgeBanner[]): boolean =>
  not(has(banners)) && maybe(currentTarget.popoverTargetElement).either(popovers.isOpen, () => false);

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

const timings = ['before', 'with'] as const;

type Timing = typeof timings[number];

const timingNames: Record<Timing, string> = {before: 'before the slide', with: 'with the slide'};

const roomOpens: Record<Timing, string> = {
  before: 'Its room opens first, then the banner slides in.',
  with: 'Its room opens while the banner slides in.'
};

const roomWaits: Record<Timing, string> = {
  before: 'Here an arriving banner waits 0.3s for its room to open. For a banner that leaves, the delays swap: the ' +
    'room waits 0.6s for the slide.',
  with: 'Here neither waits, so the banners already up move while the new one is still on its way.'
};

const bannerSettings = {
  'demos-banner-from': schema.literalUnion(...sides),
  'demos-banner-goes': schema.literalUnion(...edgeBanners.travels),
  'demos-banner-lands': schema.literalUnion(...landings),
  'demos-banner-room': schema.literalUnion(...timings)
};

type SettingName = keyof typeof bannerSettings;

const filledWith: Readonly<Partial<Record<SettingName, readonly (readonly [SettingName, string])[]>>> = {
  'demos-banner-room': [['demos-banner-from', 'top'], ['demos-banner-goes', 'down']]
};

const emptiedWith: Readonly<Partial<Record<SettingName, readonly SettingName[]>>> = {
  'demos-banner-goes': ['demos-banner-room']
};

type SettingButtonProps = {name: SettingName; value: string};

const SettingButton: FC<PropsWithChildren<SettingButtonProps>> = ({name, value, children}) => {
  const {keep, without, ...chosen} = useDecodedSearchParams(bannerSettings);
  const emptyFills = Object.fromEntries(maybe(filledWith[name]).orElse([])
    .filter(([setting]) => not(has(chosen[setting]))));
  const hydrated = useHydration();
  return <DemoButton type="button" aria-pressed={chosen[name] === value}
    disabled={not(hydrated)} className="button card-pressable ink attentive paragraph pressed-filled" onClick={() => chosen[name] === value
      ? without([name, ...maybe(emptiedWith[name]).orElse([])])
      : keep({...emptyFills, [name]: value})}>
    {children}
  </DemoButton>;
};

type Settings = {lands?: Landing; from?: Side; goes?: Travel; room?: Timing};

const placedClasses = (lands?: Landing): string => classes.of('saved', has(lands) && `lands-${lands}`);

const bannerClasses = ({lands, from}: Settings): string =>
  classes.of(placedClasses(lands), has(from) && `slides from-${from}`);

const listClasses = ({lands, from, room}: Settings, travel: Travel): string =>
  classes.of(placedClasses(lands), has(from) && `from-${from}`, `goes-${travel}`, has(room) && `room-${room}`);

const itemClasses = (from?: Side): string => classes.of('banner-item', has(from) && 'sliding-item');

const foldClasses = (room?: Timing): string => classes.of('banner-fold', has(room) && 'clipped-at-its-shadow');

const bannerTagLines = (settings: Settings): Line[] => {
  const opening = lines.plain(`<p id="saved" class="${bannerClasses(settings)}" popover="manual">`);
  return has(settings.lands) || has(settings.from) ? lines.marked([opening]) : [opening];
};

const asWritten = (travel: Travel, first: Line[], later: Line[]): Line[] =>
  edgeBanners.newestFirst(travel) ? [...later, ...first] : [...first, ...later];

const bannerListLines = (settings: Settings, travel: Travel): Line[] => lines.marked([
  lines.plain('<button popovertarget="banners" popovertargetaction="show">'),
  lines.plain('  Save'),
  lines.plain('</button>'),
  lines.plain(`<ul id="banners" class="${listClasses(settings, travel)}" popover="manual">`),
  ...asWritten(travel, [
    lines.plain(`  <li class="${itemClasses(settings.from)}">`),
    lines.plain(`    <p class="${foldClasses(settings.room)}"><span>Saved. <button aria-label="dismiss Saved.">×</button></span></p>`),
    lines.plain('  </li>')
  ], [
    lines.plain(`  <li class="${itemClasses(settings.from)}">…</li>`),
    lines.plain(`  <li class="${classes.of(itemClasses(settings.from), 'closed')}" inert>…</li>`)
  ]),
  lines.plain('</ul>')
]);

const singleBannerLines = (settings: Settings): Line[] => [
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

const markup = (settings: Settings): Line[] =>
  maybe(settings.goes).either(travel => bannerListLines(settings, travel), () => singleBannerLines(settings));

const bannerMarginRule: Line[] = lines.fromTheExhibit(carve.unit(sheet, '.saved {'));

const centeringRules: Line[] = [...popoverDefaultRule, lines.blank, ...bannerMarginRule];

const landingRule = (lands: Landing): Line[] => [
  lines.blank, ...lines.marked(lines.fromTheExhibit(carve.unit(sheet, `.lands-${lands} {`)))
];

const slideRules = (sliding: string) => (from: Side): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromTheExhibit([
    ...carve.unit(sheet, `${sliding} {`),
    ...carve.unit(sheet, `.from-${from} {`)
  ]))
];

const rightLandings: ReadonlySet<Landing> = new Set(['right', 'top-right', 'bottom-right']);

const wrapsInward = (travel: Travel, lands?: Landing): boolean =>
  not(sideways.has(travel)) && maybe(lands).either(landing => rightLandings.has(landing), () => false);

const bannerListRules = (lands?: Landing) => (travel: Travel): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromTheExhibit([
    ...carve.unit(sheet, '.saved:popover-open {'),
    ...carve.unit(sheet, `.goes-${travel}`),
    ...wrapsInward(travel, lands) ? carve.unit(sheet, ':is(.lands-right') : [],
    ...carve.unit(sheet, ':where(.goes-down'),
    ...carve.unit(sheet, '.banner-fold {'),
    ...carve.unit(sheet, '.banner-item.closed {'),
    ...carve.unit(sheet, ':not(:has(> .banner-item')
  ]))
];

const roomRules = (travel: Travel, from?: Side) => (room: Timing): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromTheExhibit([
    ...carve.unit(sheet, ':where(.room-before, .room-with) {'),
    ...carve.unit(sheet, sideways.has(travel)
      ? ':where(.room-before, .room-with):where(.goes-right'
      : ':where(.room-before, .room-with):where(.goes-down'),
    ...carve.unit(sheet, ':where(.room-before, .room-with) .banner-item {'),
    ...sideways.has(travel) ? carve.unit(sheet, ':where(.room-before, .room-with):is(.goes-right') : [],
    ...has(from) ? carve.unit(sheet, `.room-${room} .sliding-item {`) : [],
    ...carve.unit(sheet, '@media (prefers-reduced-motion')
  ])),
  ...lines.marked(carve.unit(surfaceSheet, '.clipped-at-its-shadow {'))
];

const durationLines = ({from, goes}: Settings): Line[] => has(from) || has(goes) ? [
  ...lines.marked([
    ...carve.between(timingCss, '--slide-duration:', '--slide-duration:'),
    ...has(goes) ? carve.between(timingCss, '--fold-duration:', '--fold-duration:') : []
  ]),
  lines.blank
] : [];

const bannerRules = (settings: Settings): Line[] => {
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

const chosenBanner = ({lands, from, goes, room}: Settings, banners: readonly EdgeBanner[]) => ({
  landingOr: (unchosen: string): string => maybe(lands).map(landing => landingNames[landing]).orElse(unchosen),
  whenListed: (bannerList: (travel: Travel) => ReactElement, alone: () => ReactElement): ReactElement =>
    maybe(goes).and(maybe(banners[0])).map(([travel]) => travel).either(bannerList, alone),
  whenStacked: (said: (travel: Travel) => string): string => maybe(goes).map(said).orElse(''),
  whenSlidingIntoItsRoom: (show: (timing: Timing) => ReactElement): ReactElement | null =>
    maybe(from).mBind(() => maybe(goes)).mBind(() => maybe(room)).map(show).orNull(),
  whenItsRoomOpens: (show: (timing: Timing) => ReactElement): ReactElement | null =>
    maybe(goes).mBind(() => maybe(room)).map(show).orNull()
});

export const BannerPlacementExhibit: FC = () => {
  const {
    'demos-banner-from': from, 'demos-banner-lands': lands, 'demos-banner-goes': goes, 'demos-banner-room': room,
    keep,
    without
  } = useDecodedSearchParams(bannerSettings);
  const [raised, dispatch] = useReducer(edgeBanners.reduce, edgeBanners.initial);
  const {banners} = raised;
  if (not(has(goes)) && has(banners)) dispatch(edgeBannerChange.emptied());
  const chosen = chosenBanner({lands, from, goes, room}, banners);
  const bannerId = useId();
  const hydrated = useHydration();
  const takesTheFocus = (control: HTMLButtonElement | null): void => {
    maybe(control).map(drawn => {
      drawn.focus({preventScroll: true});
      dispatch(edgeBannerChange.focusGiven());
    });
  };

  const closes = (banner: EdgeBanner): void => {
    // for a key pressed after a mouse press, Firefox draws the focus ring only if the focus moves within the press or
    // the code asks for it
    flushSync(() => dispatch(edgeBannerChange.focusHandedOn({from: banner})));
    dispatch(edgeBannerChange.closed({banner}));
  };

  return <Exhibit name="The banner, at the window’s edge">
    <figure className="banner-at-the-windows-edge field">
      <p className="paragraph">A banner is a short message that opens over the page and waits for its reader to close
        it. We write it after the button that raises it.</p>
      <p className="paragraph">Four settings follow. Until we choose, the banner opens in the middle of the window,
        and no setting adds a line to the code under it. Press a chosen edge, corner, side, direction or time again to
        undo it.</p>
      <fieldset className="lands borderless">
        <legend className="lands-label caption uppercase">It lands</legend>
        {places.map(({name, landing}) => <DemoButton type="button" key={name} aria-label={name}
          aria-pressed={lands === landing} disabled={not(hydrated)}
          className="lands-cell card hairline-outline pressed-filled ink attentive reachable"
          onClick={() => maybe(landing).either(
            chosen => chosen === lands
              ? without(['demos-banner-lands'])
              : keep({'demos-banner-lands': chosen}),
            () => maybe(lands).map(() => without(['demos-banner-lands'])))}/>)}
        <output className="lands-name caption">{chosen.landingOr('')}</output>
      </fieldset>
      <fieldset className="choices borderless">
        <legend className="choices-label caption uppercase">It comes from the</legend>
        {sides.map(side => <SettingButton key={side} name="demos-banner-from" value={side}>{side}</SettingButton>)}
      </fieldset>
      <fieldset className="choices borderless">
        <legend className="choices-label caption uppercase">A new banner goes</legend>
        {edgeBanners.travels.map(travel =>
          <SettingButton key={travel} name="demos-banner-goes" value={travel}>{travelNames[travel]}</SettingButton>)}
      </fieldset>
      <fieldset className="choices borderless">
        <legend className="choices-label caption uppercase">Its room opens</legend>
        {timings.map(timing =>
          <SettingButton key={timing} name="demos-banner-room" value={timing}>{timingNames[timing]}</SettingButton>)}
      </fieldset>
      <section className="little-window outlined-card">
        <p className="little-bar captioned-bar">The window · press Save and ×</p>
        <section className="little-view">
          <section className="little-page tab-stops focus-ringed" aria-label="The banner’s little page" tabIndex={0}>
            <p className="little-box muted-dashed-outline rounded-corners caption">text on the page</p>
            <section className="words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
              <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="show"
                ref={edgeBanners.saveIsNext(raised) ? takesTheFocus : undefined}
                onClick={event => maybe(goes).map(travel => {
                  if (singleBannerOpen(event, banners)) dispatch(edgeBannerChange.carried());
                  dispatch(edgeBannerChange.openedNext({travel}));
                })}
                className="little-button button badged-pressable attentive">Save</DemoButton>
              <p className="paragraph">Card one</p>
              {chosen.whenListed(travel => <ul id={bannerId} popover="manual"
                className={classes.of(listClasses({lands, from, room}, travel), 'unfilled')}>
                {banners.map(banner => <li key={banner.arrival} inert={not(banner.open)}
                  className={classes.of(itemClasses(from), not(banner.open) && 'closed')}>
                  <p className={foldClasses(room)}>
                    <span className="wrapping-row mint-raised caption">
                      <span>{banner.news}</span>
                      <DemoButton type="button" aria-label={`dismiss ${banner.news}`} className="little-button button badged-pressable attentive"
                        ref={edgeBanners.dismissalIsNext(raised, banner) ? takesTheFocus : undefined}
                        onClick={() => closes(banner)}>×</DemoButton>
                    </span>
                  </p>
                </li>)}
              </ul>, () => <p id={bannerId} popover="manual" className={classes.of(bannerClasses({lands, from}), 'wrapping-row mint-raised caption')}>
                <span>Saved.</span>
                <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="hide" aria-label="dismiss Saved."
                  className="little-button button badged-pressable attentive">×</DemoButton>
              </p>)}
            </section>
            <section className="words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
              <p className="paragraph">Card two</p>
              <DemoButton type="button" className="little-button button badged-pressable attentive">Open</DemoButton>
            </section>
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup({lands, from, goes, room})} saysWritten/>
        <Snippet label="CSS" lines={bannerRules({lands, from, goes, room})}/>
      </section>
      <output className="paragraph bold" aria-label="what the banner did">The banner
        opens {chosen.landingOr('in the middle')} of the window{has(from) &&
        <span className="when-motion-allowed">, sliding in from the {from}</span>}, and stays until we press
        ×.{chosen.whenStacked(travel =>
        ` Each Save adds a banner ${placedBeside(travel)} the ones already up, until all four are.`)}
      {chosen.whenSlidingIntoItsRoom(timing =>
        <span className="when-motion-allowed"> {roomOpens[timing]}</span>)}</output>
      {(has(from) || has(goes)) && <p className="paragraph">The times the motion reads, at the top of the style
        sheet, are custom properties named once in the site’s timing.css.</p>}
      <p className="paragraph"><code className="monospaced">popover="manual"</code> makes a popover that stays open
        until we close it. A plain popover closes when we click outside it or press Escape, which suits a menu. A banner
        has to wait for its reader.</p>
      <p className="paragraph">As with the menu, this site’s reset takes away the browser’s centering, so the banner
        gets margin: auto back.</p>
      {has(lands) && <ResultNote label="Where it lands:">we write over the banner’s own margin: auto. A side with the
        site’s 16px gap, var(--base-x-2), holds the banner near that edge, and a side with auto gives way. The banner
        needs no anchor, because it belongs to the window and not to its button. On a phone, the site lifts the bottom
        places above its own bars.</ResultNote>}
      {has(from) && <ResultLine label="Where it comes from:">a closed banner is not drawn at all, so it has no place to
        slide from. translate gives it one outside the window: 100vh is the window’s height and 100vw is its width.
        @starting-style says where an arriving banner starts, since it has no earlier style to start
        from. {has(goes) ? 'The panel stays in the top layer and never slides. Each item slides in and '
          + 'out on its own.' : 'Leaving, it would drop out of the top layer at once, so transition-property holds '
          + 'display and overlay, with allow-discrete, until the slide out ends, where the browser supports overlay.'}
      </ResultLine>}
      {has(goes) && <ResultNote label="More than one:">the popover becomes a panel, and each banner is an item in its
        list. Save’s popovertarget shows the panel, and script opens an item. When we press ×, script gives that
        item the class closed and makes it inert, so Tab skips its × while it slides away.
        The style sheet hides it with display: none, and allow-discrete makes that wait until any slide has
        ended. Once no item is open, :has() hides the empty panel as well, so a screen reader meets no empty
        list.</ResultNote>}
      {chosen.whenItsRoomOpens(timing =>
        <ResultLine label="Its room:">each item is a grid of three tracks, the banner’s room between two
          half gaps. Open, they are half a gap, 1fr and half a gap; closed, they are 0, 0fr and 0. The p is what
          the track opens and closes, so the card’s look sits on a span inside it; a track can’t close past its item’s
          own padding and border. The p also wears clipped-at-its-shadow, a clip-path that cuts off whatever its
          closing track leaves outside the p, except the shadow’s own reach, so a closing banner’s words never spill
          over its neighbors.{has(from) && ' The track and the translate are two properties in one transition, so ' +
          `each can have its own delay. ${roomWaits[timing]}`}
        </ResultLine>)}
      {(has(from) || (has(goes) && has(room))) &&
        <ResultLine label="For a reader who asks for less motion:">inside @media (prefers-reduced-motion: reduce) we set
          the durations{has(goes) && has(room) && ' and the delays'} to 0s, and the banner opens in place.</ResultLine>}
      <ResultNote label="For a screen reader:">showing a popover announces nothing, so the site’s banner panel is also
        an alert, and a screen reader reads out the news it holds.</ResultNote>
      <ResultLine label="Tab order:">the little page, Save, then {has(goes)
        ? 'the × of each open banner' : 'the banner’s × while it is open'}, then Open. The {has(goes)
        ? 'banners sit after their' : 'banner sits after its'} button in the code.</ResultLine>
      <ResultNote label="Compared with:">nothing. The top layer is above every stacking context on the
        page.</ResultNote>
    </figure>
    <p className="paragraph">
      <strong className="bold">The banner, at the window’s edge.</strong> Four settings, each empty to start with:
      where the banner lands, where it comes from, where a new banner goes, and when its room opens.
    </p>
  </Exhibit>;
};
