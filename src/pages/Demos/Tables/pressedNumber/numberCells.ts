import {Maybe, maybe, nothing} from '@ryandur/sand';
import {modifiers} from '@components/modifiers';
import {pressedNumber, PressedNumber} from './pressedNumber';

type Key = Pick<KeyboardEvent, 'altKey' | 'metaKey' | 'ctrlKey' | 'key' | 'preventDefault'>;

type InItsCell = {readonly number: PressedNumber; readonly cell: HTMLTableCellElement};

export type Pressing = {
  readonly pressed: Maybe<PressedNumber>;
  readonly press: (number: PressedNumber) => void;
};

const cellIn = (body: HTMLTableSectionElement, number: PressedNumber): Maybe<HTMLTableCellElement> => {
  const {row, column} = pressedNumber.placeOf(number);
  return maybe(body.rows[row]).mBind(({cells}) => maybe(cells[column]));
};

const clicked = ({number, cell}: InItsCell, {press}: Pressing): void => {
  press(number);
  cell.focus();
};

const keyed = (event: Key, {number, cell}: InItsCell, {pressed, press}: Pressing): void => {
  const next = modifiers.leftToTheBrowser(event) ? nothing() : pressedNumber.keyed(event.key, number, pressed);
  next.map(to => {
    event.preventDefault();
    press(to);
    maybe(cell.closest('tbody')).mBind(body => cellIn(body, to)).map(reached => reached.focus());
  });
};

export const numberCells = {cellIn, clicked, keyed};
