import {FC, startTransition, useCallback, useEffect, useMemo, useState} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {DataRouter, NavigationType, RouterProvider} from 'react-router';
import {Arrival, arrival, ArrivalDrawn} from '@navigation/arrival';
import {SettledAt, settledIn} from '@navigation/settled';
import {redraw} from '@navigation';
import {PageFocus, PagePaints, popovers, PushedLast, ThePage} from '@page';
import {galleryForms} from '@pages/Gallery';
import {Site} from './Site';

type RoutedSiteProps = {router: DataRouter; arrived: Arrival};

const pushedLastAfter: Readonly<Record<NavigationType, (pushedLast: boolean) => boolean>> = {
  [NavigationType.Pop]: () => false,
  [NavigationType.Push]: () => true,
  [NavigationType.Replace]: pushedLast => pushedLast
};

const pageHasFocus = (): boolean => document.hasFocus();
const logError = (error: unknown): void => console.error(error);

const RoutedSite: FC<RoutedSiteProps> = ({router, arrived}) => {
  const [pushedLast, notePush] = useState(false);
  const settledAt = useMemo(() => settledIn(router), [router]);
  useEffect(() => arrived.follow(router), [arrived, router]);
  const noteTheMove = useCallback(() => notePush(pushedLastAfter[router.state.historyAction]), [router]);
  const drawAtOnce = useCallback((drawTheMove: () => unknown) => redraw.atOnce(() => {
    noteTheMove();
    drawTheMove();
  }), [noteTheMove]);
  useEffect(() => router.subscribe(noteTheMove), [router, noteTheMove]);
  return <PushedLast.Provider value={pushedLast}><Site><ArrivalDrawn.Provider value={arrived.drawn}>
    <PageFocus.Provider value={pageHasFocus}>
      <PagePaints.Provider value={window}>
        <ThePage.Provider value={window}>
          <SettledAt.Provider value={settledAt}>
            <RouterProvider router={router} flushSync={drawAtOnce} onError={logError}/>
          </SettledAt.Provider>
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
        <RoutedSite router={router} arrived={arrival(window)}/>);
    });
  },
  afresh: (router: DataRouter): void => {
    popovers(window).closedWhenThePhoneLayoutEnds();
    popovers(window).closedOnBackAndForward();
    galleryForms(window).putBackOnBackAndForward();
    createRoot(document)
      .render(<RoutedSite router={router} arrived={arrival(window)}/>);
  }
};
