import {has, maybe, Maybe} from '@ryandur/sand';
import {
  Children,
  FC,
  PropsWithChildren,
  ReactNode,
  StrictMode,
  isValidElement,
  startTransition,
  useEffect,
  useLayoutEffect,
  useState
} from 'react';
import {Outlet, Route, RouteObject, RouterProvider, createMemoryRouter, createRoutesFromElements, matchRoutes, useLocation, useNavigate} from 'react-router';
import {arrival, ArrivalContext} from '@navigation/arrival';
import {SettledCheckContext, settledIn} from '@navigation/settledCheck';
import {PageFocusContext} from '@page';
import {PagePaintsContext} from '@page/pagePaints';
import {PageTime, pageTime, PageTimeContext} from '@page/pageTime';
import {browserClock} from '@page/pageTime/browserClock';
import {PageContext} from '@page/pageWindow';
import {SiteProviders} from '../SiteProviders';
import {Opener, RoomModule, roomsOpenedBy, siteHolding} from '../routes';
import {Environment, environment} from '@transport';
import {Feed} from '@components/market/__test_support';
import {freshBrowser, Tab} from './freshBrowser';
import {ReportedErrorsContext} from './reportedErrorsContext';
import {useReportedErrors} from './useReportedErrors';

type Props = PropsWithChildren<{
  readonly at?: string;
  readonly cameFrom?: string;
  readonly feed?: Feed;
  readonly environment?: Partial<Environment>;
  readonly pageHasFocus?: () => boolean;
  readonly page?: Tab;
  readonly time?: PageTime;
}>;

const timeInUTC = pageTime.from({clock: browserClock, timeZone: 'UTC'});

const Probes: FC<{backable: boolean; page: Tab}> = ({backable, page}) => {
  const {pathname, search, hash} = useLocation();
  const navigate = useNavigate();
  const errors = useReportedErrors();
  useLayoutEffect(() => page.arrivesAt(`${pathname}${search}${hash}`), [page, pathname, search, hash]);

  return <>
    <Outlet/>
    <output aria-label="url path">{pathname}</output>
    <output aria-label="url search">{search}</output>
    <output aria-label="url fragment">{hash}</output>
    <ul aria-label="errors reported">{errors.map((error, at) => <li key={`${at} ${error}`}>{error}</li>)}</ul>
    {backable && <button type="button" onClick={() => void navigate(-1)}>browser back</button>}
    {backable && <button type="button" onClick={() => void navigate(1)}>browser forward</button>}
  </>;
};

const modules = import.meta.glob<RoomModule>('../pages/**/{route,tab}.tsx', {eager: true});

const eagerly: Opener = file => {
  const {Room, ErrorBoundary} = modules[`../${file}`];
  return {Component: Room, ErrorBoundary};
};

const siteRooms = roomsOpenedBy(eagerly);

const described = (error: unknown): string => error instanceof Error ? error.message : String(error);

const openedAt = (page: Tab, at: string): Tab => {
  page.arrivesAt(at);
  return page;
};

const routed = (children: ReactNode): boolean =>
  Children.toArray(children).every(child => isValidElement(child) && child.type === Route);

const pathOf = (at: string): string => new URL(at, 'http://test').pathname;

const roomAt = (at: string): Maybe<RouteObject> =>
  maybe(matchRoutes(siteRooms, pathOf(at)))
    .mBind(matches => maybe(matches[matches.length - 1]))
    .map(({route}) => route);

const routesAt = (at: string, children: ReactNode): RouteObject[] =>
  routed(children)
    ? createRoutesFromElements(children)
    : roomAt(at)
      .map(({path, ErrorBoundary}): RouteObject[] => [{path, ErrorBoundary, element: children}])
      .orElse([{path: pathOf(at), element: children}]);

export const TestApp: FC<Props> = ({
  at = '/', cameFrom, feed, environment: overrides = {}, pageHasFocus = () => document.hasFocus(), page: given,
  time = timeInUTC, children
}) => {
  const [page] = useState(() => openedAt(maybe(given).orElse(freshBrowser().tab()), at));
  const [settings] = useState(() => Object.defineProperties(
    {...environment, ...(has(feed) ? {tradeFeed: feed.url} : {})},
    Object.getOwnPropertyDescriptors(overrides)));
  const backable = has(cameFrom);
  const [memory] = useState(() => createMemoryRouter([{
    id: 'probes',
    element: <Probes backable={backable} page={page}/>,
    errorElement: <Probes backable={backable} page={page}/>,
    children: [siteHolding(has(children) ? [...routesAt(at, children), {path: '*', element: null}] : siteRooms)]
  }], {initialEntries: maybe(cameFrom).map(from => [from, at]).orElse([at]), hydrationData: {}}));
  const [settledAt] = useState(() => settledIn(memory));
  const [arrived] = useState(() => arrival(window));
  useEffect(() => arrived.follow(memory), [arrived, memory]);
  const [reported, setReported] = useState<readonly string[]>([]);
  const report = (error: unknown): void =>
    startTransition(() => setReported(errors => [...errors, described(error)]));

  return <ReportedErrorsContext.Provider value={reported}>
    <StrictMode>
      <SiteProviders environment={settings}>
        <ArrivalContext.Provider value={arrived}>
          <PageFocusContext.Provider value={pageHasFocus}>
            <PagePaintsContext.Provider value={window}>
              <PageTimeContext.Provider value={time}>
                <PageContext.Provider value={page}>
                  <SettledCheckContext.Provider value={settledAt}>
                    <RouterProvider router={memory} useTransitions={false} onError={report}/>
                  </SettledCheckContext.Provider>
                </PageContext.Provider>
              </PageTimeContext.Provider>
            </PagePaintsContext.Provider>
          </PageFocusContext.Provider>
        </ArrivalContext.Provider>
      </SiteProviders>
    </StrictMode>
  </ReportedErrorsContext.Provider>;
};
