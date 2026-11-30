import type {Motion, Origin} from '../../Controls';
import tableHtml from './table.html?raw';

export type Dressing = {
  readonly origin: Origin;
  readonly motion: Motion;
};

export const startingTable = ({origin, motion}: Dressing): string =>
  tableHtml.replace('class="sortable fancy-table apportioned hide animated"', `class="sortable fancy-table apportioned ${origin} ${motion}"`);
