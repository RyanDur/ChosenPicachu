import {FC, startTransition, useCallback, useEffect, useMemo, useReducer} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {DataRouter, NavigationType, RouterProvider} from 'react-router';
import {actions, reducers} from '@components/store';
import {Arrival, arrival, ArrivalContext} from '@navigation/arrival';
import {SettledCheckContext, settledIn} from '@navigation/settledCheck';
import {LastHistoryStepContext, PageFocusContext} from '@page';
import {PagePaintsContext} from '@page/pagePaints';
import {pageTime, PageTimeContext} from '@page/pageTime';
import {browserClock} from '@page/pageTime/browserClock';
import {PageContext} from '@page/pageWindow';
import {Site} from './Site';

type RoutedSiteProps = {router: DataRouter; arrived: Arrival};

type PageMoved = {readonly type: 'moved'; readonly by: NavigationType};

const moved = actions.creatorsOf<PageMoved>()('moved');

const lastHistoryStepReduce = reducers.from<NavigationType, PageMoved>({
  moved: (lastHistoryStep, {by}): NavigationType => by === NavigationType.Replace ? lastHistoryStep : by
});

const pageHasFocus = (): boolean => document.hasFocus();
const readerTime = pageTime.from({clock: browserClock, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone});
const logError = (error: unknown): void => console.error(error);

const RoutedSite: FC<RoutedSiteProps> = ({router, arrived}) => {
  const [lastHistoryStep, dispatch] = useReducer(lastHistoryStepReduce, NavigationType.Pop);
  const settledAt = useMemo(() => settledIn(router), [router]);
  useEffect(() => arrived.follow(router), [arrived, router]);
  const noteMove = useCallback(() => dispatch(moved({by: router.state.historyAction})), [router]);
  useEffect(() => router.subscribe(noteMove), [router, noteMove]);
  return <LastHistoryStepContext.Provider value={lastHistoryStep}><Site><ArrivalContext.Provider value={arrived}>
    <PageFocusContext.Provider value={pageHasFocus}>
      <PagePaintsContext.Provider value={window}>
        <PageTimeContext.Provider value={readerTime}>
          <PageContext.Provider value={window}>
            <SettledCheckContext.Provider value={settledAt}>
              {/* every update a live feed sends throws away a move drawn in a transition,
                so a busy page could hold the old one for seconds */}
              <RouterProvider router={router} useTransitions={false} onError={logError}/>
            </SettledCheckContext.Provider>
          </PageContext.Provider>
        </PageTimeContext.Provider>
      </PagePaintsContext.Provider>
    </PageFocusContext.Provider>
  </ArrivalContext.Provider></Site></LastHistoryStepContext.Provider>;
};

export const hydrateSite = {
  fromBuiltPage: (router: DataRouter): void => {
    startTransition(() => {
      hydrateRoot(document,
        <RoutedSite router={router} arrived={arrival(window)}/>);
    });
  },
  afresh: (router: DataRouter): void => {
    createRoot(document)
      .render(<RoutedSite router={router} arrived={arrival(window)}/>);
  }
};
