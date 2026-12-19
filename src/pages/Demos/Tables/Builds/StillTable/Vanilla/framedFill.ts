import {Maybe, maybe, some} from '@ryandur/sand';
import {Store, store} from '@components/store';
import {Exchange} from '../../../../Market';
import {ReaderChoices, choicesMessage} from '../../../choicesMessage';
import {choicesAppliedMessage} from '../../../choicesAppliedMessage';
import {numberPressedMessage} from '../../../numberPressedMessage';
import {numberSaidMessage} from '../../../numberSaidMessage';
import {numberCells} from '../../../numberCells';
import {pressedNumber, PressedNumber} from '../../../pressedNumber';
import {marketRefusal} from '../..';
import {Snapshot} from '../table-snapshot';
import {marketFill} from './fill';
import {pressedCells} from './pressedCells';
import {ShownNumbers, ShownNumbersAction, shownNumbers} from './shownNumbers';

type Shown = Store<ShownNumbers, ShownNumbersAction>;

type Framed = {readonly framed: Window; readonly table: HTMLTableElement; readonly status: Element};

const show = ({table, status}: Framed, {rows, busy, refused}: Snapshot): void => {
  marketFill.write(table, rows);
  table.setAttribute('aria-busy', String(busy));
  status.textContent = refused ? marketRefusal : '';
};

const tellTheWords = ({framed}: Framed, shown: ShownNumbers): void =>
  framed.parent.postMessage(numberSaidMessage.telling(shownNumbers.saidOf(shown)), framed.origin);

const pressing = ({framed}: Framed, shown: Shown) => (number: PressedNumber): void => {
  if (pressedNumber.isPressed(shownNumbers.pressedIn(shown.state), number)) return;
  shown.dispatch(shownNumbers.numberPressed(number));
  framed.parent.postMessage(numberPressedMessage.telling(some(number)), framed.origin);
};

const fromItsPage = ({framed}: Framed, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

const obey = ({framed, table}: Framed, shown: Shown, {widths, numbers}: ReaderChoices): void => {
  table.classList.toggle('columns-sized-by-content', widths === 'sized');
  shown.dispatch(shownNumbers.readerChose(numbers));
  framed.parent.postMessage(choicesAppliedMessage.telling(), framed.origin);
};

const holdsThePagesFocus = ({frameElement}: Window): boolean =>
  maybe(frameElement).map(frame => frame.ownerDocument.activeElement === frame).orElse(false);

const follow = ({framed, table}: Framed, shown: Shown, pressed: Maybe<PressedNumber>): void => {
  shown.dispatch(shownNumbers.numberPressed(pressed.orElse(undefined)));
  if (holdsThePagesFocus(framed)) numberCells.followed(maybe(table.ownerDocument.activeElement), pressed);
};

const hearing = (framing: Framed, shown: Shown) => (heard: MessageEvent): void => {
  if (fromItsPage(framing, heard)) {
    choicesMessage.heard(heard.data).map(choices => obey(framing, shown, choices));
    numberPressedMessage.heard(heard.data).map(pressed => follow(framing, shown, pressed));
  }
};

const stand = (framing: Framed, exchange: Exchange): void => {
  const shown = store({slice: shownNumbers.slice});
  shown.subscribe((_, current) => {
    show(framing, shownNumbers.snapshotOf(current()));
    pressedCells.mark(framing.table, shownNumbers.pressedIn(current()));
    tellTheWords(framing, current());
  });
  pressedCells.listen(framing.table, pressing(framing, shown));
  framing.framed.addEventListener('message', hearing(framing, shown));
  marketFill.ask(exchange, {
    arrived: rows => shown.dispatch(shownNumbers.marketAnswered(rows)),
    refused: () => shown.dispatch(shownNumbers.marketRefused()),
    unasked: () => shown.dispatch(shownNumbers.noMarketToAsk())
  });
};

const into = (document: Document, framed: Window, exchange: Exchange): void => {
  maybe(document.querySelector('table')).map(table =>
    maybe(document.querySelector('output')).map(status => stand({framed, table, status}, exchange)));
};

export const framedFill = {into};
