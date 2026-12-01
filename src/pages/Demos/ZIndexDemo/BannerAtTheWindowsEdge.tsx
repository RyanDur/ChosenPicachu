import {FC, useId} from 'react';
import * as schema from 'schemawax';
import {has, maybe, not} from '@ryandur/sand';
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

const sideLook = 'button card hairline-outline rounded-corners paragraph attentive reachable';

type Settings = {lands?: Landing; from?: Side};

const bannerClasses = ({lands, from}: Settings): string => classNames('saved',
  has(lands) && `lands-${lands}`, has(from) && `slides from-${from}`);

const theBanner = (settings: Settings): Line[] => {
  const opening = lines.plain(`<p id="saved" class="${bannerClasses(settings)}" popover="manual">`);
  return has(settings.lands) || has(settings.from) ? lines.marked([opening]) : [opening];
};

const markup = (settings: Settings): Line[] => [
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

const theBannersMargin: Line[] = lines.fromTheExhibit(carve.unit(sheet, '.saved {'));

const theCentering: Line[] = [...theBrowsersOwnRule, lines.blank, ...theBannersMargin];

const theLanding = (lands: Landing): Line[] => [
  lines.blank, ...lines.marked(lines.fromTheExhibit(carve.unit(sheet, `.lands-${lands} {`)))
];

const theSlide = (from: Side): Line[] => [
  lines.blank,
  ...lines.marked(lines.fromTheExhibit([
    ...carve.unit(sheet, '.slides {'),
    ...carve.unit(sheet, `.from-${from} {`)
  ]))
];

const theRules = ({lands, from}: Settings): Line[] => [
  ...theCentering,
  ...maybe(lands).map(theLanding).orElse([]),
  ...maybe(from).map(theSlide).orElse([])
];

export const BannerAtTheWindowsEdge: FC = () => {
  const {
    'demos-banner-from': from, 'demos-banner-lands': lands, updateSearchParams, removeSearchParams
  } = useSearchParamsObject({
    'demos-banner-from': schema.literalUnion(...sides),
    'demos-banner-lands': schema.literalUnion(...landings)
  });
  const landingName = maybe(lands).map(landing => landingNames[landing]);
  const bannerId = useId();
  const hydrated = useHydrated();

  return <Exhibit name="The banner, at the window’s edge">
    <figure className="banner-at-the-windows-edge field">
      <p className="paragraph">A banner is a short message that opens over the page and waits for its reader to close
        it. We write it after the button that raises it.</p>
      <p className="paragraph">Two settings follow. Until we choose, the banner opens in the middle of the window, and
        neither setting adds a line to the code under it. Press a chosen place or side again to undo it.</p>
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
      <fieldset className="comes-from borderless">
        <legend className="comes-from-label caption uppercase">It comes from the</legend>
        {sides.map(side => <DemoButton type="button" key={side} aria-pressed={from === side} disabled={not(hydrated)}
          className={classNames(sideLook, 'pressed-filled ink')}
          onClick={() => from === side
            ? removeSearchParams(['demos-banner-from'])
            : updateSearchParams({'demos-banner-from': side})}>
          {side}
        </DemoButton>)}
      </fieldset>
      <section className="little-window card hairline-outline rounded-corners">
        <p className="little-bar caption uppercase field hairline-rule-below">The window · press Save and ×</p>
        <section className="little-view">
          <section className="little-page tab-stops focus-ringed" aria-label="The banner’s little page" tabIndex={0}>
            <TextOnThePage/>
            <section className="words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
              <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="show"
                className={littleButtonLook}>Save</DemoButton>
              <p className="paragraph">Card one</p>
              <p id={bannerId} popover="manual"
                className={classNames('saved wrapping-row plan-mint hairline-outline rounded-corners lifted caption',
                  has(lands) && `lands-${lands}`, has(from) && `slides from-${from}`)}>
                <span>Saved.</span>
                <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="hide" aria-label="dismiss Saved."
                  className={littleButtonLook}>×</DemoButton>
              </p>
            </section>
            <section className="words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
              <p className="paragraph">Card two</p>
              <DemoButton type="button" className={littleButtonLook}>Open</DemoButton>
            </section>
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup({lands, from})}/>
        <Snippet label="CSS" lines={theRules({lands, from})}/>
      </section>
      <Verdict aria-label="what the banner did">The banner
        opens {landingName.orElse('in the middle')} of the window{has(from) &&
        <span className="when-motion-allowed">, sliding in from the {from}</span>}, and stays until we press ×.</Verdict>
      <p className="paragraph"><code className="monospaced">popover="manual"</code> makes a popover that stays open
        until we close it. A plain popover closes when we click outside it or press Escape, which suits a menu. A banner
        has to wait for its reader.</p>
      <p className="paragraph">As with the menu, this site’s reset takes away the browser’s centering, so the banner
        gets margin: auto back.</p>
      {has(lands) && <ResultLine label="Where it lands:">we write over the margin in the browser’s own rule. A side with
        the site’s 16px gap, var(--base-x-2), holds the banner near that edge, and a side with auto gives way. The
        banner needs no anchor, because it belongs to the window and not to its button. On a phone, the site lifts the
        bottom places above its own bars.</ResultLine>}
      {has(from) && <>
        <ResultLine label="Where it comes from:">a closed banner is not drawn at all, so it has no place to slide from.
          translate gives it one outside the window: 100vh is the window’s height and 100vw is its width.
          @starting-style says where an arriving banner starts, since it has no earlier style to start
          from. Leaving, it would drop out of the top layer at once, so transition-property holds display and overlay,
          with allow-discrete, until the slide out ends, where the browser supports overlay.</ResultLine>
        <ResultLine label="For a reader who asks for less motion:">inside @media (prefers-reduced-motion: reduce) we set
          the durations to 0s, and the banner opens in place.</ResultLine>
      </>}
      <ResultLine label="For a screen reader:">showing a popover announces nothing, so the site’s banner adds its news
        to an alert that stays on the page.</ResultLine>
      <ResultLine label="Tab order:">the little page, Save, then the banner’s × while it is open, then Open. The banner
        sits after its button in the code.</ResultLine>
      <ResultLine label="Compared with:">nothing. The top layer is above every stacking context on the page.</ResultLine>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The banner, at the window’s edge.</strong> Two settings, each empty to start with: where
      the banner lands and where it comes from.
    </ExhibitFoot>
  </Exhibit>;
};
