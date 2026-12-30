import {FC, startTransition, useCallback, useEffect, useMemo, useReducer} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {DataRouter, NavigationType, RouterProvider} from 'react-router';
import {actions, reducers} from '@components/store';
import {Arrival, arrival, ArrivalContext} from '@navigation/arrival';
import {SettledCheckContext, settledIn} from '@navigation/settledCheck';
import {LastMoveContext, PageFocusContext} from '@page';
import {PagePaintsContext} from '@page/pagePaints';
import {PageContext} from '@page/pageWindow';
import {Site} from './Site';

type RoutedSiteProps = {router: DataRouter; arrived: Arrival};

type PageMoved = {readonly type: 'moved'; readonly by: NavigationType};

const moved = actions.creatorsOf<PageMoved>()('moved');

const lastMoveReduce = reducers.from<NavigationType, PageMoved>({
  moved: (lastMove, {by}): NavigationType => by === NavigationType.Replace ? lastMove : by
});

const pageHasFocus = (): boolean => document.hasFocus();
const logError = (error: unknown): void => console.error(error);

const RoutedSite: FC<RoutedSiteProps> = ({router, arrived}) => {
  const [lastMove, dispatch] = useReducer(lastMoveReduce, NavigationType.Pop);
  const settledAt = useMemo(() => settledIn(router), [router]);
  useEffect(() => arrived.follow(router), [arrived, router]);
  const noteTheMove = useCallback(() => dispatch(moved({by: router.state.historyAction})), [router]);
  useEffect(() => router.subscribe(noteTheMove), [router, noteTheMove]);
  return <LastMoveContext.Provider value={lastMove}><Site><ArrivalContext.Provider value={arrived}>
    <PageFocusContext.Provider value={pageHasFocus}>
      <PagePaintsContext.Provider value={window}>
        <PageContext.Provider value={window}>
          <SettledCheckContext.Provider value={settledAt}>
            {/* every update a live feed sends throws away a move drawn in a transition,
              so a busy page could hold the old one for seconds */}
            <RouterProvider router={router} useTransitions={false} onError={logError}/>
          </SettledCheckContext.Provider>
        </PageContext.Provider>
      </PagePaintsContext.Provider>
    </PageFocusContext.Provider>
  </ArrivalContext.Provider></Site></LastMoveContext.Provider>;
};

export const hydrateSite = {
  overTheBuiltPage: (router: DataRouter): void => {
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
