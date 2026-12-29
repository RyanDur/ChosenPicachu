import {Maybe} from '@ryandur/sand';
import {numberCells, Pressing} from '../../../numberCells';
import {pressedNumber, PressedNumber} from '../../../pressedNumber';

const mark = ({tBodies: [body]}: HTMLTableElement, pressed: Maybe<PressedNumber>): void =>
  pressedNumber.every.forEach(number => numberCells.cellIn(body, number).map(cell => {
    cell.classList.toggle('ringed', pressedNumber.isPressed(pressed, number));
    cell.tabIndex = pressedNumber.isTabStop(pressed, number) ? 0 : -1;
  }));

const listen = ({tBodies: [body]}: HTMLTableElement, pressing: () => Pressing): void =>
  pressedNumber.every.forEach(number => numberCells.cellIn(body, number).map(cell => {
    cell.addEventListener('click', () => numberCells.clicked({number, cell}, pressing()));
    cell.addEventListener('keydown', event => numberCells.keyed(event, {number, cell}, pressing()));
  }));

export const pressedCells = {mark, listen};
