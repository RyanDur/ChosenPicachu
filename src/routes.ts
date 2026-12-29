import {FC} from 'react';
import {NonIndexRouteObject, RouteObject} from 'react-router';
import {Paths} from '@navigation';
import {demoTabListings} from '@pages/Demos';
import {dragSortPartListings} from '@pages/Demos/DragAndDrop';
import {GalleryPaths} from '@pages/Gallery';
import {ErrorBoundary, Root} from './root';
import {ClosedRoom} from '@page';
import {WaitingRoom} from './WaitingRoom';

export type RoomModule = {readonly Room: FC; readonly ErrorBoundary?: FC};

type Opened = Pick<NonIndexRouteObject, 'lazy' | 'Component' | 'ErrorBoundary'>;

export type Opener = (file: string) => Opened;

const modules = import.meta.glob<RoomModule>('./pages/**/{route,tab}.tsx');

export const lazily = (opened: (file: string) => void = () => undefined): Opener => file => ({
  lazy: async () => {
    opened(file);
    const {Room, ErrorBoundary} = await modules[`./${file}`]();
    return {Component: Room, ErrorBoundary};
  }
});

const demoTabs: Record<keyof typeof demoTabListings, string> = {
  accordions: 'pages/Demos/Accordions/tab.tsx',
  'z-index': 'pages/Demos/ZIndexDemo/tab.tsx',
  'drag-and-drop': 'pages/Demos/DragAndDrop/tab.tsx',
  charts: 'pages/Demos/Charts/tab.tsx',
  tables: 'pages/Demos/Tables/tab.tsx'
};

const dragSortParts: Record<keyof typeof dragSortPartListings, string> = {
  'where-it-may-land': 'pages/Demos/DragAndDrop/parts/where-it-may-land/route.tsx',
  'the-order-changes': 'pages/Demos/DragAndDrop/parts/the-order-changes/route.tsx',
  'making-room': 'pages/Demos/DragAndDrop/parts/making-room/route.tsx',
  'the-item-left-behind': 'pages/Demos/DragAndDrop/parts/the-item-left-behind/route.tsx',
  'sliding-the-neighbors': 'pages/Demos/DragAndDrop/parts/sliding-the-neighbors/route.tsx',
  'the-same-moves-from-the-keyboard': 'pages/Demos/DragAndDrop/parts/the-same-moves-from-the-keyboard/route.tsx'
};

export const siteHolding = (rooms: RouteObject[]): NonIndexRouteObject => ({
  id: 'root',
  path: '/',
  Component: Root,
  ErrorBoundary,
  children: [{ErrorBoundary: ClosedRoom, HydrateFallback: WaitingRoom, children: rooms}]
});

export const roomsOpenedBy = (open: Opener): RouteObject[] => [
  {path: Paths.home, ...open('pages/Home/route.tsx')},
  {path: Paths.demos, ...open('pages/Demos/SavedTab/route.tsx')},
  {
    ...open('pages/Demos/route.tsx'),
    children: [
      ...Object.entries(demoTabs).map(([topic, file]) => ({path: `${Paths.demos}${topic}/`, ...open(file)})),
      {path: `${Paths.demos}accordions/:part/`, ...open(demoTabs.accordions)},
      {path: `${Paths.demos}z-index/:part/`, ...open(demoTabs['z-index'])},
      ...Object.entries(dragSortParts)
        .map(([page, file]) => ({path: `${Paths.demos}drag-and-drop/${page}/`, ...open(file)})),
      {path: `${Paths.demos}tables/:page/`, ...open(demoTabs.tables)},
      {path: Paths.chartTutorial, ...open(demoTabs.charts)}
    ]
  },
  {path: Paths.users, ...open('pages/Users/route.tsx')},
  {path: `${Paths.artGallery}${GalleryPaths.home}`, ...open('pages/Gallery/route.tsx')},
  {path: `${Paths.artGallery}${GalleryPaths.piece}`, ...open('pages/Gallery/Piece/route.tsx')},
  {path: Paths.games, ...open('pages/Games/route.tsx')},
  {path: Paths.record, ...open('pages/Record/route.tsx')},
  {path: Paths.practice, ...open('pages/Practice/SavedTab/route.tsx')},
  {path: Paths.practiceTab, ...open('pages/Practice/route.tsx')},
  {path: Paths.development, ...open('pages/Practice/SavedTab/route.tsx')},
  {path: '*', ...open('pages/NoRoom/route.tsx')}
];

export const siteOpenedBy = (open: Opener): NonIndexRouteObject => siteHolding(roomsOpenedBy(open));
