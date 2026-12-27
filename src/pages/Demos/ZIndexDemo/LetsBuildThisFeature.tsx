import {FC} from 'react';
import {classes} from '@components';
import {attributionLook, quotationLook, quoteLook} from '@components/Quotation';
import {DemoTopics} from '@pages/Demos';
import {TabLink} from '@pages/Demos/TabLink';
import {Stories} from '../Recipe';
import {BannerAtTheWindowsEdge} from './BannerAtTheWindowsEdge';
import {RaiseABanner} from './RaiseABanner';
import {MenuBesideItsButton} from './MenuBesideItsButton';
import {TopLayerRecipe} from './TopLayerRecipe';
import {MultipleRecipe} from './MultipleRecipe';
import '../Recipe/Recipe.css';
import '../Tutorials.css';

export const LetsBuildThisFeature: FC = () => <>
  <MenuBesideItsButton/>
  <p className="paragraph pretty-wrapped">We are going to build this site’s banner: the panel that carries the news,
    whatever the news is. Elsewhere on this site it reports real trouble. On this page a Save button in a little window
    raises one, and the Raise a banner button by the recipe raises the real one so you can watch it work.</p>
  <BannerAtTheWindowsEdge/>
  <figure className={quotationLook}>
    <blockquote><p className={classes.of(quoteLook, 'paragraph')}>
      When something breaks, tell me. Do not make me guess why the chart went quiet,
      and do not hide the note under the thing that broke.
    </p></blockquote>
    <figcaption className={attributionLook}>a user</figcaption>
  </figure>
  <p className="paragraph pretty-wrapped">
    A <a
      className="signpost"
      href="https://initialcapacity.io/insights/user-story"
      target="_blank"
      rel="noreferrer">user story</a> is a card, a conversation and a confirmation. The card names who wants what
    and why. The conversation settles what the card leaves open. The confirmation says what a reader meets when the
    story is done. Here is the banner’s, walked through once.
  </p>
  <p className="story walked-through card rounded-corners lifted">
    <span className="can paragraph bold">As a reader who missed the news, I want the banner to raise
      it,</span> <span className="so-that paragraph italic muted-ink">so that I do not go looking.</span>
  </p>
  <p className="paragraph pretty-wrapped">
    The user’s words above settled two things. ‘Tell me’ means the banner speaks up on its own: it is an alert, so a
    screen reader, the program that reads a page aloud, announces a new note without the reader going to look. ‘Do not
    hide the note under the thing that broke’ means the banner is a popover. The browser shows it in the top layer,
    above every stacking context on the page, so no card is drawn over it.
  </p>
  <p className="paragraph pretty-wrapped">
    Each phrase read that way is a clue: a line of what the user said, and what it commits the build to.
  </p>
  <p className="paragraph pretty-wrapped">
    The user’s words left open where on the window the note sits, how it arrives, and how several stand at once.
    The <TabLink to={DemoTopics.accordions}>dials</TabLink> on the steps below are those answers: each is a control
    that sets how the banner behaves, and the cards settle them one at a time.
  </p>
  <p className="paragraph pretty-wrapped">The confirmation is two lines a reader can check against the page.</p>
  <ul className="confirmation" aria-label="the confirmation">
    <li className="paragraph">Given a page with the news raised, when a card with a z-index of its own scrolls past,
      then the note stays on top.
    </li>
    <li className="paragraph">Given a reader with a screen reader, when news is raised, then it is read out without
      the reader going to look.
    </li>
  </ul>
  <p className="paragraph pretty-wrapped">
    Every card below is one of those stories, shortened. Its headline says who gets what and its second line says why;
    the steps inside say what each conversation settled, with the real code from this site, so what you read is what
    runs. Its confirmation is a journey this site runs. The dials place
    the stack, choose its entrance and pick how it grows. Where a step depends on a dial, that dial sits on the
    step. The links go to MDN, if you want more.
  </p>
  <section aria-label="build the banners yourself" className="build-steps">
    <RaiseABanner/>
    <Stories>
      <TopLayerRecipe/>
      <MultipleRecipe/>
    </Stories>
  </section>
</>;
