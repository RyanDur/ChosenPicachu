import {FC, startTransition, useCallback, useEffect, useMemo, useReducer} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {DataRouter, NavigationType, RouterProvider} from 'react-router';
import {actions, reducers} from '@components/store';
import {Arrival, arrival, ArrivalDrawn} from '@navigation/arrival';
import {SettledAt, settledIn} from '@navigation/settled';
import {PageFocusContext, PagePaintsContext, PushedLast} from '@page';
import {PageContext} from '@page/thePage';
import {Site} from './Site';

type RoutedSiteProps = {router: DataRouter; arrived: Arrival};

const pushedLastAfter: Readonly<Record<NavigationType, (pushedLast: boolean) => boolean>> = {
  [NavigationType.Pop]: () => false,
  [NavigationType.Push]: () => true,
  [NavigationType.Replace]: pushedLast => pushedLast
};

type PageMoved = {readonly type: 'moved'; readonly by: NavigationType};

const moved = actions.creatorsOf<PageMoved>()('moved');

const pushedLastReduce = reducers.from<boolean, PageMoved>({
  moved: (pushedLast, {by}): boolean => pushedLastAfter[by](pushedLast)
});

const pageHasFocus = (): boolean => document.hasFocus();
const logError = (error: unknown): void => console.error(error);

const RoutedSite: FC<RoutedSiteProps> = ({router, arrived}) => {
  const [pushedLast, dispatch] = useReducer(pushedLastReduce, false);
  const settledAt = useMemo(() => settledIn(router), [router]);
  useEffect(() => arrived.follow(router), [arrived, router]);
  const noteTheMove = useCallback(() => dispatch(moved({by: router.state.historyAction})), [router]);
  useEffect(() => router.subscribe(noteTheMove), [router, noteTheMove]);
  return <PushedLast.Provider value={pushedLast}><Site><ArrivalDrawn.Provider value={arrived.drawn}>
    <PageFocusContext.Provider value={pageHasFocus}>
      <PagePaintsContext.Provider value={window}>
        <PageContext.Provider value={window}>
          <SettledAt.Provider value={settledAt}>
            {/* every update a live feed sends throws away a move drawn in a transition,
              so a busy page could hold the old one for seconds */}
            <RouterProvider router={router} useTransitions={false} onError={logError}/>
          </SettledAt.Provider>
        </PageContext.Provider>
      </PagePaintsContext.Provider>
    </PageFocusContext.Provider>
  </ArrivalDrawn.Provider></Site></PushedLast.Provider>;
};

export const hydrateTheSite = {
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
