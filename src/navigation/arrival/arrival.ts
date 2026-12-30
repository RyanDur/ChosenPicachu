import {DataRouter, Location, NavigationType, RouterState} from 'react-router';
import {empty, Maybe, maybe, not, notEmpty} from '@ryandur/sand';
import {store, Store} from '@components/store';
import {settledIn} from '@navigation/settledCheck';
import {landing, TargetSighting, Watch} from './landing';

export type Page =
  Pick<Window, 'document' | 'scrollY' | 'requestAnimationFrame' | 'cancelAnimationFrame' | 'addEventListener'>;

export type Arrival = {
  readonly follow: (router: DataRouter) => () => void;
  readonly drawn: (location: Location) => void;
};

const targetNamedBy = (page: Page, id: string): Maybe<Element> => maybe(page.document.getElementById(id));

const measured = (page: Page, target: Element): TargetSighting => ({
  top: target.getBoundingClientRect().top + page.scrollY,
  pageHeight: page.document.documentElement.scrollHeight,
  visible: target.checkVisibility()
});

const landingAround = (target: Element): Element => target.closest('[tabindex="-1"]') ?? target;

const openFoldsAround = (target: Element): void => {
  const fold = target.closest('details:not([open])');
  if (fold instanceof HTMLDetailsElement) {
    fold.open = true;
    openFoldsAround(fold);
  }
};

const landedOn = (target: Element): void => {
  target.scrollIntoView();
  const around = landingAround(target);
  if (around instanceof HTMLElement) around.focus({preventScroll: true});
};

const readerMoves = ['pointerdown', 'wheel', 'touchmove', 'keydown'] as const;

const landOnceItHoldsStill = (page: Page, id: string): (() => void) => {
  const frameRequest = store<number, number>({slice: {initial: 0, reduce: (_, request) => request}});
  const readerMoved = new AbortController();
  const stop = (): void => {
    page.cancelAnimationFrame(frameRequest.state);
    readerMoved.abort();
  };
  const lookNextFrame = (foldsOpened: boolean, watch?: Watch): void => {
    frameRequest.dispatch(page.requestAnimationFrame(now => {
      const looking = watch ?? landing.watching(now);
      const target = targetNamedBy(page, id);
      const opened = foldsOpened || target.map(found => {
        openFoldsAround(found);
        return true;
      }).orElse(false);
      const next = target.map(found => landing.watched(looking, measured(page, found)))
        .orElse(landing.lookedFor(looking, now));
      if (next === 'land') target.map(landedOn);
      if (next === 'land' || next === 'given up') readerMoved.abort();
      else lookNextFrame(opened, next);
    }));
  };
  readerMoves.forEach(move =>
    page.addEventListener(move, stop, {capture: true, passive: true, signal: readerMoved.signal}));
  lookNextFrame(false);
  return stop;
};

const nothingToStop = (): void => undefined;

const landWhereAsked = (page: Page, hash: string): (() => void) =>
  maybe(hash.slice(1), notEmpty).map(id => landOnceItHoldsStill(page, id)).orElse(nothingToStop);

type FollowedLocation = {readonly key: string; readonly stopLanding: () => void};

const followedTo = (key: string, stopLanding: () => void): FollowedLocation => ({key, stopLanding});

const notFollowedYet: FollowedLocation = followedTo('', nothingToStop);

type Drawings = Store<void, Location>;

// the browser resolves a fragment before the page has drawn it and restores Back and Forward by itself, and the
// router moves on before React draws the page it leads to
const following = (page: Page, drawings: Drawings) => (router: DataRouter): (() => void) => {
  const followed = store<FollowedLocation, FollowedLocation>({
    slice: {initial: notFollowedYet, reduce: (_, next) => next}
  });
  const settledAt = settledIn(router);
  const arrivedAt = (location: Location): void => {
    if (not(settledAt(location)) || location.key === followed.state.key) return;
    const opening = empty(followed.state.key);
    followed.state.stopLanding();
    const landsWhereAsked = opening || router.state.historyAction !== NavigationType.Pop;
    followed.dispatch(followedTo(location.key,
      landsWhereAsked ? landWhereAsked(page, location.hash) : nothingToStop));
  };
  const routerMoved = ({initialized, location, navigation}: RouterState): void => {
    if (navigation.state !== 'idle') followed.state.stopLanding();
    else if (initialized && empty(followed.state.key)) arrivedAt(location);
  };
  routerMoved(router.state);
  const stopHearing = drawings.subscribe((_previous, _current, _dispatch, location) => arrivedAt(location));
  const unsubscribe = router.subscribe(routerMoved);
  return () => {
    unsubscribe();
    stopHearing();
    followed.state.stopLanding();
  };
};

export const arrival = (page: Page): Arrival => {
  const drawings: Drawings = store<void, Location>({slice: {initial: undefined, reduce: () => undefined}});
  return {
    follow: following(page, drawings),
    drawn: location => drawings.dispatch(location)
  };
};
