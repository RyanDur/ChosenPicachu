import {FC, startTransition, useEffect, useSyncExternalStore} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {DataRouter, NavigationType, RouterProvider} from 'react-router';
import {Arrival, arrival, ArrivalDrawn} from '@navigation/arrival';
import {redraw} from '@navigation';
import {store, Store} from '@components/store';
import {PageFocus, PagePaints, popovers, PushedLast, ThePage} from '@page';
import {galleryForms} from '@pages/Gallery';
import {Site} from './Site';

type Moves = Store<boolean, NavigationType>;
type RoutedSiteProps = {router: DataRouter; arrived: Arrival; moves: Moves};

const pageHasFocus = (): boolean => document.hasFocus();
const logError = (error: unknown): void => console.error(error);

// hears the router before RouterProvider does, so the class that lets a layout slide is drawn with the new address
const movesOf = (router: DataRouter): Moves => {
  const moves: Moves = store({
    slice: {
      initial: false,
      reduce: (pushedLast: boolean, move: NavigationType) =>
        move === NavigationType.Replace ? pushedLast : move === NavigationType.Push
    }
  });
  router.subscribe(({historyAction}) => moves.dispatch(historyAction));
  return moves;
};

const RoutedSite: FC<RoutedSiteProps> = ({router, arrived, moves}) => {
  const pushedLast = useSyncExternalStore(moves.subscribe, () => moves.state, () => false);
  useEffect(() => arrived.follow(router), [arrived, router]);
  return <PushedLast.Provider value={pushedLast}><Site><ArrivalDrawn.Provider value={arrived.drawn}>
    <PageFocus.Provider value={pageHasFocus}>
      <PagePaints.Provider value={window}>
        <ThePage.Provider value={window}>
          <RouterProvider router={router} flushSync={redraw.atOnce} onError={logError}/>
        </ThePage.Provider>
      </PagePaints.Provider>
    </PageFocus.Provider>
  </ArrivalDrawn.Provider></Site></PushedLast.Provider>;
};

export const hydrateTheSite = {
  overTheBuiltPage: (router: DataRouter): void => {
    popovers(window).closedWhenThePhoneLayoutEnds();
    popovers(window).closedOnBackAndForward();
    galleryForms(window).putBackOnBackAndForward();
    startTransition(() => {
      hydrateRoot(document,
        <RoutedSite router={router} arrived={arrival(window)} moves={movesOf(router)}/>);
    });
  },
  afresh: (router: DataRouter): void => {
    popovers(window).closedWhenThePhoneLayoutEnds();
    popovers(window).closedOnBackAndForward();
    galleryForms(window).putBackOnBackAndForward();
    createRoot(document)
      .render(<RoutedSite router={router} arrived={arrival(window)} moves={movesOf(router)}/>);
  }
};
