import {maybe, Maybe, nothing} from '@ryandur/sand';
import {PixelSizes, survey} from './survey';
import {ModifierKeys, modifierKeys} from '@components/modifierKeys';

type ArrowKey = ModifierKeys & {
  key: string;
  preventDefault: () => void;
};

type ArrowListener = (event: ArrowKey) => void;
type ColumnNudge = {from: number; to: number; widths: PixelSizes};
export type RowNudge = {from: number; to: number; heights: PixelSizes};
type RowMoves = {nudged: (nudge: RowNudge) => void; moved: (nudge: RowNudge) => void};

type Steps = Readonly<Record<string, 1 | -1>>;

type Arrows = {
  columnSteps: Steps;
  rowSteps: Steps;
  column: (
    held: string, order: () => readonly string[], widths: () => PixelSizes, arrange: (nudge: ColumnNudge) => void
  ) => ArrowListener;
  row: (held: string, standing: () => readonly string[], heights: () => PixelSizes, moves: RowMoves) => ArrowListener;
};

const columnSteps: Steps = {ArrowRight: 1, ArrowLeft: -1};

const rowSteps: Steps = {ArrowDown: 1, ArrowUp: -1};

const stepOf = (steps: Steps, event: ArrowKey): Maybe<1 | -1> =>
  modifierKeys.isBrowserShortcut(event) ? nothing() : maybe(steps[event.key]);

const column: Arrows['column'] = (held, order, widths, arrange) => event => {
  stepOf(columnSteps, event).map(toward => {
    event.preventDefault();
    const columns = order();
    if (survey.anchored(columns.indexOf(held), columns.length)) {
      return;
    }
    const {from, to} = survey.nudgedColumn(columns, held, toward);
    if (to !== from) {
      arrange({from, to, widths: widths()});
    }
  });
};

const row: Arrows['row'] = (held, standing, heights, {nudged, moved}) => event => {
  stepOf(rowSteps, event).map(toward => {
    event.preventDefault();
    const {from, to} = survey.nudgedRow(standing(), held, toward);
    const nudge = {from, to, heights: heights()};
    nudged(nudge);
    if (to !== from) {
      moved(nudge);
    }
  });
};

export const arrows: Arrows = {columnSteps, rowSteps, column, row};
