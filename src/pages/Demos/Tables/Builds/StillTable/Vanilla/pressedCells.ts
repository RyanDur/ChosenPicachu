import {Maybe} from '@ryandur/sand';
import {numberCells} from '../../../numberCells';
import {pressedNumber, PressedNumber} from '../../../pressedNumber';

type Press = (number: PressedNumber) => void;

const mark = ({tBodies: [body]}: HTMLTableElement, pressed: Maybe<PressedNumber>): void =>
  pressedNumber.every.forEach(number => numberCells.cellIn(body, number).map(cell => {
    cell.classList.toggle('ringed', pressedNumber.isPressed(pressed, number));
    cell.tabIndex = pressedNumber.isTabStop(pressed, number) ? 0 : -1;
  }));

const listen = ({tBodies: [body]}: HTMLTableElement, press: Press): void =>
  pressedNumber.every.forEach(number => numberCells.cellIn(body, number).map(cell => {
    cell.addEventListener('focus', () => press(number));
    cell.addEventListener('keydown', event => numberCells.stepped(event, number, cell));
  }));

export const pressedCells = {mark, listen};
