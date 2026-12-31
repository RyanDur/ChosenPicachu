import {columnStory} from './columnStory';
import {liveTableStory} from './liveTableStory';
import {menuStory} from './menuStory';
import {resizeStory} from './resizeStory';
import {rowStory} from './rowStory';
import {stillTableStory} from './stillTableStory';
import {TableStory} from './tableStory';

export const tableStories = {
  'the-still-table': stillTableStory,
  'the-live-table-and-the-store': liveTableStory,
  column: columnStory,
  row: rowStory,
  menu: menuStory,
  resize: resizeStory
} satisfies Record<string, TableStory>;
