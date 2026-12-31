import {FC} from 'react';
import {NonIndexRouteObject, RouteObject} from 'react-router';
import {Paths} from '@navigation';
import {partListings} from '@pages/Demos';
import {demoTabListings} from '@pages/Demos/tab';
import {GalleryPaths} from '@pages/Gallery';
import {ErrorBoundary, Root} from './root';
import {ClosedRoom} from '@page/closedRoom/ClosedRoom';
import {WaitingRoom} from './WaitingRoom';

export type RoomModule = {readonly Room: FC; readonly ErrorBoundary?: FC};

type RoomRoute = Pick<NonIndexRouteObject, 'lazy' | 'Component' | 'ErrorBoundary'>;

export type Opener = (file: string) => RoomRoute;

const modules = import.meta.glob<RoomModule>('./pages/**/{route,tab}.tsx');

export const lazily = (opened: (file: string) => void = () => undefined): Opener => file => ({
  lazy: async () => {
    opened(file);
    const {Room, ErrorBoundary} = await modules[`./${file}`]();
    return {Component: Room, ErrorBoundary};
  }
});

const dragSortParts: Record<keyof typeof partListings['drag-and-drop'], string> = {
  'where-it-may-land': 'pages/Demos/DragAndDrop/dropAcceptancePart/route.tsx',
  'the-order-changes': 'pages/Demos/DragAndDrop/dropReorderPart/route.tsx',
  'making-room': 'pages/Demos/DragAndDrop/reorderTimingPart/route.tsx',
  'the-item-left-behind': 'pages/Demos/DragAndDrop/dragSourcePart/route.tsx',
  'sliding-the-neighbors': 'pages/Demos/DragAndDrop/reorderAnimationPart/route.tsx',
  'the-same-moves-from-the-keyboard': 'pages/Demos/DragAndDrop/keyboardReorderPart/route.tsx'
};

type TabFiles = {readonly tab: string; readonly parts: Readonly<Record<string, string>>};

const oneFile = (file: string): TabFiles => ({tab: file, parts: {':part': file}});

const demoTabs: Record<keyof typeof demoTabListings, TabFiles> = {
  accordions: oneFile('pages/Demos/Accordions/tab.tsx'),
  'z-index': oneFile('pages/Demos/ZIndex/tab.tsx'),
  'drag-and-drop': {tab: 'pages/Demos/DragAndDrop/tab.tsx', parts: dragSortParts},
  charts: oneFile('pages/Demos/Charts/tab.tsx'),
  tables: oneFile('pages/Demos/Tables/tab.tsx')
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
    children: Object.entries(demoTabs).flatMap(([slug, {tab, parts}]) => [
      {path: `${Paths.demos}${slug}/`, ...open(tab)},
      ...Object.entries(parts).map(([part, file]) => ({path: `${Paths.demos}${slug}/${part}/`, ...open(file)}))
    ])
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
