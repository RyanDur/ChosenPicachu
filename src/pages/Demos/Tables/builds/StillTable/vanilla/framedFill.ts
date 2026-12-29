import {maybe, some} from '@ryandur/sand';
import {Store, store} from '@components/store';
import {FeedSettings} from '@components/market';
import {ReaderChoices, choicesMessage} from '../../../choicesMessage';
import {choicesAppliedMessage} from '../../../choicesAppliedMessage';
import {numberPressedMessage} from '../../../numberPressedMessage';
import {numberSaidMessage} from '../../../numberSaidMessage';
import {Pressing} from '../../../numberCells';
import {marketRefusal} from '../..';
import {TableSnapshot} from '../tableSnapshotContext';
import {marketFill} from './fill';
import {pressedCells} from './pressedCells';
import {ShownNumbers, ShownNumbersAction, shownNumbers} from './shownNumbers';

type Shown = Store<ShownNumbers, ShownNumbersAction>;

type Framed = {readonly framed: Window; readonly table: HTMLTableElement; readonly status: Element};

const show = ({table, status}: Framed, {rows, busy, refused}: TableSnapshot): void => {
  marketFill.write(table, rows);
  table.setAttribute('aria-busy', String(busy));
  status.textContent = refused ? marketRefusal : '';
};

const tellTheWords = ({framed}: Framed, shown: ShownNumbers): void =>
  framed.parent.postMessage(numberSaidMessage.telling(shownNumbers.saidOf(shown)), framed.origin);

const pressing = ({framed}: Framed, shown: Shown) => (): Pressing => ({
  pressed: shownNumbers.pressedIn(shown.state),
  press: number => {
    shown.dispatch(shownNumbers.numberPressed({pressed: number}));
    framed.parent.postMessage(numberPressedMessage.telling(some(number)), framed.origin);
  }
});

const fromItsPage = ({framed}: Framed, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

const obey = ({framed, table}: Framed, shown: Shown, {widths, numbers}: ReaderChoices): void => {
  table.classList.toggle('columns-sized-by-content', widths === 'sized');
  shown.dispatch(shownNumbers.readerChose({numbers}));
  framed.parent.postMessage(choicesAppliedMessage.telling(), framed.origin);
};

const hearing = (framing: Framed, shown: Shown) => (heard: MessageEvent): void => {
  if (fromItsPage(framing, heard)) {
    choicesMessage.heard(heard.data).map(choices => obey(framing, shown, choices));
    numberPressedMessage.heard(heard.data).map(pressed =>
      shown.dispatch(shownNumbers.numberPressed({pressed: pressed.orElse(undefined)})));
  }
};

const stand = (framing: Framed, feedSettings: FeedSettings): void => {
  const shown = store({slice: shownNumbers.slice});
  shown.subscribe((_, current) => {
    show(framing, shownNumbers.snapshotOf(current()));
    pressedCells.mark(framing.table, shownNumbers.pressedIn(current()));
    tellTheWords(framing, current());
  });
  pressedCells.listen(framing.table, pressing(framing, shown));
  framing.framed.addEventListener('message', hearing(framing, shown));
  marketFill.ask(feedSettings, {
    arrived: rows => shown.dispatch(shownNumbers.marketAnswered({rows})),
    refused: () => shown.dispatch(shownNumbers.marketRefused()),
    unasked: () => shown.dispatch(shownNumbers.marketUnasked())
  });
};

const into = (document: Document, framed: Window, feedSettings: FeedSettings): void => {
  maybe(document.querySelector('table')).map(table =>
    maybe(document.querySelector('output')).map(status => stand({framed, table, status}, feedSettings)));
};

export const framedFill = {into};
