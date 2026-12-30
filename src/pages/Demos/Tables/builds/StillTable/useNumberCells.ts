import {KeyboardEvent, MouseEvent} from 'react';
import {classes} from '@components';
import {Measures, NumberName} from '@components/market/lookbacks';
import {numberCells, CellPress, pressedNumber} from '../../pressedNumber';
import {usePressedNumber} from './usePressedNumber';

export const useNumberCells = () => {
  const {pressed, addressedNumber, press} = usePressedNumber();
  const pressing = (): CellPress => ({pressed: addressedNumber(), press});
  const cellFor = ({lookback}: Measures, measure: NumberName) => {
    const number = {lookback: lookback.key, measure};
    return {
      className: classes.of('numbers-lined-up cell ruled-cell', pressedNumber.isPressed(pressed, number) && 'ringed'),
      tabIndex: pressedNumber.isTabStop(pressed, number) ? 0 : -1,
      onClick: ({currentTarget: cell}: MouseEvent<HTMLTableCellElement>) =>
        numberCells.clicked({number, cell}, pressing()),
      onKeyDown: (event: KeyboardEvent<HTMLTableCellElement>) =>
        numberCells.keyed(event, {number, cell: event.currentTarget}, pressing())
    };
  };
  return {cellFor};
};
