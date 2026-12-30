import {ReactNode} from 'react';
import {renderToReadableStream} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, RouteObject, StaticRouterProvider} from 'react-router';
import {Paths} from '@navigation';
import {accordionPartListings} from '@pages/Demos/Accordions/partPages';
import {oldChartPages} from '@pages/Demos/Charts/chosenChart';
import {chartPartListings} from '@pages/Demos/Charts/partPages';
import {demoTabListings} from '@pages/Demos/tab';
import {dragSortPartListings} from '@pages/Demos/DragAndDrop/partPages';
import {practiceTabListings} from '@pages/Practice';
import {tablePartListings, tableTutorialListings, tableTutorials} from '@pages/Demos/Tables/partPages';
import {zIndexPartListings} from '@pages/Demos/ZIndex/partPages';
import {FallbackPage} from './FallbackPage';
import {Site} from './Site';
import {is, not} from '@ryandur/sand';
import {lazily, siteOpenedBy} from './routes';
import {store} from '@components/store';

const basename = import.meta.env.BASE_URL;

const fixed = Object.values(Paths).filter(path => path.startsWith('/') && not(path.includes(':')));
const tabsOf = (page: string, listings: object): string[] => Object.keys(listings).map(tab => `${page}${tab}/`);

const pages = [
  ...fixed,
  ...tabsOf(Paths.demos, demoTabListings),
  ...tabsOf(`${Paths.demos}accordions/`, accordionPartListings),
  ...tabsOf(`${Paths.demos}z-index/`, zIndexPartListings),
  ...tabsOf(`${Paths.demos}drag-and-drop/`, dragSortPartListings),
  ...tabsOf(`${Paths.demos}charts/`, chartPartListings),
  ...oldChartPages.all,
  ...tabsOf(`${Paths.demos}tables/`, tableTutorialListings),
  ...[...tableTutorials.retired.keys()].map(slug => `${Paths.demos}tables/${slug}/`),
  ...tabsOf(`${Paths.demos}tables/`, tablePartListings),
  ...tabsOf(Paths.practice, practiceTabListings)
];

const collecting = <Value,>() =>
  store<readonly Value[], Value>({slice: {initial: [], reduce: (kept, value) => [...kept, value]}});

const written = async (app: ReactNode): Promise<string> => {
  const failures = collecting<unknown>();
  const stream = await renderToReadableStream(app, {
    // React writes a boundary past this size out of line, where only script can reveal it
    progressiveChunkSize: Number.POSITIVE_INFINITY,
    onError: error => failures.dispatch(error)
  });
  await stream.allReady;
  if (is(failures.state.length)) throw failures.state[0];
  return new Response(stream).text();
};

const drawn = async (routes: RouteObject[], path: string): Promise<string> => {
  const handler = createStaticHandler(routes, {basename});
  const context = await handler.query(new Request(new URL(`${basename}${path.slice(1)}`, 'http://localhost')));
  if (context instanceof Response) throw new Error(`${path} answered ${context.status}, not a page`);
  return written(<Site>
    <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false}/>
  </Site>);
};

const page = async (path: string): Promise<{html: string; rooms: string[]}> => {
  const rooms = collecting<string>();
  const html = await drawn([siteOpenedBy(lazily(file => rooms.dispatch(file)))], path);
  return {html, rooms: [...rooms.state]};
};

const fallback = (): Promise<string> => drawn([{id: 'root', path: '*', Component: FallbackPage}], '/');

export const prerender = {pages, page, fallback};
