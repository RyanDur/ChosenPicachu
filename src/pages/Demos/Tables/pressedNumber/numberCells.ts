import {Maybe, maybe, nothing} from '@ryandur/sand';
import {modifierKeys} from '@components/modifierKeys';
import {pressedNumber, PressedNumber} from './pressedNumber';

type Key = Pick<KeyboardEvent, 'altKey' | 'metaKey' | 'ctrlKey' | 'key' | 'preventDefault'>;

type PlacedNumber = {readonly number: PressedNumber; readonly cell: HTMLTableCellElement};

export type CellPress = {
  readonly pressed: Maybe<PressedNumber>;
  readonly press: (number: PressedNumber) => void;
};

const cellIn = (body: HTMLTableSectionElement, number: PressedNumber): Maybe<HTMLTableCellElement> => {
  const {row, column} = pressedNumber.placeOf(number);
  return maybe(body.rows[row]).mBind(({cells}) => maybe(cells[column]));
};

const clicked = ({number, cell}: PlacedNumber, {press}: CellPress): void => {
  press(number);
  cell.focus();
};

const keyed = (event: Key, {number, cell}: PlacedNumber, {pressed, press}: CellPress): void => {
  const next = modifierKeys.isBrowserShortcut(event) ? nothing() : pressedNumber.keyed(event.key, number, pressed);
  next.map(to => {
    event.preventDefault();
    press(to);
    maybe(cell.closest('tbody')).mBind(body => cellIn(body, to)).map(reached => reached.focus());
  });
};

export const numberCells = {cellIn, clicked, keyed};
