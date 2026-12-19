import {Maybe, maybe, nothing} from '@ryandur/sand';
import {modifiers} from '@components';
import {pressedNumber, PressedNumber} from './pressedNumber';

type Arrow = Pick<KeyboardEvent, 'altKey' | 'metaKey' | 'ctrlKey' | 'key' | 'preventDefault'>;

const cellIn = (body: HTMLTableSectionElement, number: PressedNumber): Maybe<HTMLTableCellElement> => {
  const {row, column} = pressedNumber.placeOf(number);
  return maybe(body.rows[row]).mBind(({cells}) => maybe(cells[column]));
};

const stepped = (event: Arrow, from: PressedNumber, cell: HTMLTableCellElement): void => {
  const next = modifiers.leftToTheBrowser(event) ? nothing() : pressedNumber.stepped(from, event.key);
  next.map(to => {
    event.preventDefault();
    maybe(cell.closest('tbody')).mBind(body => cellIn(body, to)).map(reached => reached.focus());
  });
};

const followed = (focused: Maybe<Element>, pressed: Maybe<PressedNumber>): void => {
  focused.mBind(element => maybe(element.closest('td'))).mBind(cell => maybe(cell.closest('tbody'))).map(body =>
    pressed.mBind((number): Maybe<HTMLElement> => cellIn(body, number)).or(() => maybe(body.closest('section')))
      .map(reached => reached.focus({preventScroll: true})));
};

export const numberCells = {cellIn, stepped, followed};
