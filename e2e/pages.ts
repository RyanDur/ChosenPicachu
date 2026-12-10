import type {Locator, Page} from '@playwright/test';
import {chartsPage, demosPage} from './__test_support';

type Role = Parameters<Page['getByRole']>[0];

export type SitePage = {
  readonly name: string;
  readonly path: string;
  readonly ready: Role;
  readonly loaded?: (page: Page) => Locator;
  readonly budgeted?: true;
};

export const pages: readonly SitePage[] = [
  {name: 'home', path: '', ready: 'main', budgeted: true},
  {name: 'record', path: 'record/', ready: 'main', budgeted: true},
  {name: 'practice structure', path: 'practice/structure/', ready: 'main', budgeted: true},
  {name: 'practice presentation', path: 'practice/presentation/', ready: 'main', budgeted: true},
  {name: 'practice behavior', path: 'practice/behavior/', ready: 'main', budgeted: true},
  {name: 'demos', path: 'demos/accordions/', ready: 'main', budgeted: true},
  {name: 'demos, inclusive folds', path: 'demos/accordions/?demos-fold-type=inclusive', ready: 'main'},
  {name: 'a box remembers the fold', path: 'demos/accordions/a-box-remembers-the-fold/', ready: 'main', budgeted: true},
  {name: 'the max-height guess', path: 'demos/accordions/the-max-height-guess/', ready: 'main', budgeted: true},
  {name: 'the measured height', path: 'demos/accordions/the-measured-height/', ready: 'main', budgeted: true},
  {name: 'what the platform gives now', path: 'demos/accordions/what-the-platform-gives-now/', ready: 'main', budgeted: true},
  {name: 'how a sliding fold moves', path: 'demos/accordions/how-a-sliding-fold-moves/', ready: 'main', budgeted: true},
  {name: 'z-index', path: 'demos/z-index/', ready: 'main', budgeted: true},
  {name: 'why Third is on top', path: 'demos/z-index/why-third-is-on-top/', ready: 'main', budgeted: true},
  {name: 'how position places a box', path: 'demos/z-index/how-position-places-a-box/', ready: 'main', budgeted: true},
  {name: 'why 9999 still loses', path: 'demos/z-index/why-9999-still-loses/', ready: 'main', budgeted: true},
  {name: 'what else forms a stacking context', path: 'demos/z-index/what-else-forms-a-stacking-context/', ready: 'main', budgeted: true},
  {name: 'why the popover wins', path: 'demos/z-index/why-the-popover-wins/', ready: 'main', budgeted: true},
  {
    name: 'a modal with the dialog element', path: 'demos/z-index/a-modal-with-the-dialog-element/', ready: 'main',
    budgeted: true
  },
  {name: 'why a fixed banner still loses', path: 'demos/z-index/why-a-fixed-banner-still-loses/', ready: 'main', budgeted: true},
  {name: 'let’s build this feature', path: 'demos/z-index/lets-build-this-feature/', ready: 'main', budgeted: true},
  {
    name: 'let’s build this feature, with the banner coming from the left',
    path: 'demos/z-index/lets-build-this-feature/?demos-banner-from=left',
    ready: 'main',
    loaded: page => page.getByRole('button', {name: 'left', exact: true, pressed: true})
  },
  {name: 'charts', path: 'demos/charts/', ready: 'main', loaded: page => chartsPage(page).priceDelta},
  {
    name: 'tables',
    path: 'demos/tables/',
    ready: 'main',
    loaded: page => page.getByRole('heading', {level: 2, name: 'let’s build this feature'}),
    budgeted: true
  },
  {
    name: 'start with the need',
    path: 'demos/tables/the-need-and-its-clues/',
    ready: 'main',
    loaded: page => page.getByRole('heading', {level: 2, name: 'Start with the need'}),
    budgeted: true
  },
  {
    name: 'the sketch',
    path: 'demos/tables/the-sketch/',
    ready: 'main',
    loaded: page => page.getByRole('heading', {level: 2, name: 'Sketch a design from the need'}),
    budgeted: true
  },
  {
    name: 'the slices',
    path: 'demos/tables/the-slices/',
    ready: 'main',
    loaded: page => page.getByRole('heading', {level: 2, name: 'Slice the design into stories'}),
    budgeted: true
  },
  {
    name: 'Read the market in a table',
    path: 'demos/tables/the-still-table/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'the still table'}).getByRole('columnheader', {name: 'trades'}),
    budgeted: true
  },
  {
    name: 'Watch the market live',
    path: 'demos/tables/the-live-table-and-the-store/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'the live table'}).getByRole('columnheader', {name: 'trades'}),
    budgeted: true
  },
  {
    name: 'the live table in vanilla',
    path: 'demos/tables/the-live-table-and-the-store/?demos-world=vanilla',
    ready: 'main',
    loaded: page => page.getByTitle('the live table, in vanilla'),
    budgeted: true
  },
  {
    name: 'tables in vanilla',
    path: 'demos/tables/the-still-table/?demos-world=vanilla',
    ready: 'main',
    loaded: page => page.getByTitle('the still table, in vanilla'),
    budgeted: true
  },
  {
    name: 'the living table in vanilla',
    path: 'demos/tables/resize/?demos-world=vanilla',
    ready: 'main',
    loaded: page => page.getByTitle('the living table, in vanilla'),
    budgeted: true
  },
  {
    name: 'draw the chart',
    path: 'demos/charts/draw-the-chart/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'A line through the closing prices'})
  },
  {
    name: 'open a socket',
    path: 'demos/charts/open-a-socket/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'The messages, as they arrive'})
  },
  {
    name: 'join the past',
    path: 'demos/charts/join-the-past/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'The past, then the live trades'})
  },
  {
    name: 'group trades into buckets',
    path: 'demos/charts/group-trades-into-buckets/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'The chart, drawn by the feed'})
  },
  {name: 'price chart tutorial', path: 'demos/charts/price/', ready: 'main', loaded: page => demosPage(page).recipeStory},
  {name: 'candles chart tutorial', path: 'demos/charts/candles/', ready: 'main', loaded: page => demosPage(page).recipeStory},
  {name: 'pressure chart tutorial', path: 'demos/charts/pressure/', ready: 'main', loaded: page => demosPage(page).recipeStory},
  {name: 'pie chart tutorial', path: 'demos/charts/pie/', ready: 'main', loaded: page => demosPage(page).recipeStory},
  {name: 'workspace part', path: 'demos/charts/the-workspace/', ready: 'main', loaded: page => chartsPage(page).priceDelta},
  {
    name: 'column tutorial',
    path: 'demos/tables/column/',
    ready: 'main',
    loaded: page => page.getByRole('region', {name: 'live aggregations'}).getByRole('columnheader', {name: /^trades/}),
    budgeted: true
  },
  {name: 'row tutorial', path: 'demos/tables/row/', ready: 'main', loaded: page => demosPage(page).recipeStory, budgeted: true},
  {name: 'menu tutorial', path: 'demos/tables/menu/', ready: 'main', loaded: page => demosPage(page).recipeStory, budgeted: true},
  {name: 'resize tutorial', path: 'demos/tables/resize/', ready: 'main', loaded: page => demosPage(page).recipeStory, budgeted: true},
  {
    name: 'drag sort',
    path: 'demos/drag-and-drop/',
    ready: 'main',
    loaded: page => page.getByRole('list', {name: 'sortable list'}).getByRole('listitem').first(),
    budgeted: true
  },
  {name: 'where it may land', path: 'demos/drag-and-drop/where-it-may-land/', ready: 'main', budgeted: true},
  {name: 'the order changes', path: 'demos/drag-and-drop/the-order-changes/', ready: 'main', budgeted: true},
  {name: 'making room', path: 'demos/drag-and-drop/making-room/', ready: 'main', budgeted: true},
  {name: 'the item left behind', path: 'demos/drag-and-drop/the-item-left-behind/', ready: 'main', budgeted: true},
  {name: 'sliding the neighbors', path: 'demos/drag-and-drop/sliding-the-neighbors/', ready: 'main', budgeted: true},
  {
    name: 'the same moves from the keyboard',
    path: 'demos/drag-and-drop/the-same-moves-from-the-keyboard/',
    ready: 'main',
    budgeted: true
  },
  {name: 'users', path: 'users/', ready: 'table', budgeted: true},
  {
    name: 'gallery',
    path: 'gallery/?gallery-tab=vam',
    ready: 'main',
    loaded: page => page.getByRole('figure').first(),
    budgeted: true
  },
  {name: 'games', path: 'games/', ready: 'main', budgeted: true},
  {name: 'no room', path: 'nowhere/', ready: 'main'}
];

export const budgeted = (): readonly SitePage[] => pages.filter(page => page.budgeted === true);
