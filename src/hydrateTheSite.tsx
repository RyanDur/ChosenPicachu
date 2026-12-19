import {FC, startTransition, useEffect, useState} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {DataRouter, NavigationType, RouterProvider} from 'react-router';
import {Arrival, arrival, ArrivalDrawn} from '@navigation/arrival';
import {redrawnAtOnce} from '@navigation';
import {PageFocus, PagePaints, popovers, PushedLast, ThePage} from '@page';
import {galleryForms} from '@pages/Gallery';
import {Site} from './Site';

type RoutedSiteProps = {router: DataRouter; arrived: Arrival};

const pageHasFocus = (): boolean => document.hasFocus();
const logError = (error: unknown): void => console.error(error);

const RoutedSite: FC<RoutedSiteProps> = ({router, arrived}) => {
  const [pushedLast, notePush] = useState(false);
  useEffect(() => arrived.follow(router), [arrived, router]);
  useEffect(() => router.subscribe(({historyAction}) => {
    if (historyAction !== NavigationType.Replace) notePush(historyAction === NavigationType.Push);
  }), [router]);
  return <PushedLast.Provider value={pushedLast}><Site><ArrivalDrawn.Provider value={arrived.drawn}>
    <PageFocus.Provider value={pageHasFocus}>
      <PagePaints.Provider value={window}>
        <ThePage.Provider value={window}>
          <RouterProvider router={router} flushSync={redrawnAtOnce} onError={logError}/>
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
