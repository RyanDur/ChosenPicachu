import {FC} from 'react';
import {classes} from '@components';
import {Measures, NumberName} from '../../../Market';
import {numberCells} from '../../numberCells';
import {pressedNumber} from '../../pressedNumber';
import {usePressedNumber} from '../../usePressedNumber';
import {numberCellLook} from './numberCellLook';

type InItsRow = {row: Measures; measure: NumberName};

export const NumberCell: FC<InItsRow> = ({row, measure}) => {
  const {pressed, press} = usePressedNumber();
  const number = {lookback: row.lookback.key, measure};
  return <td className={classes.of(numberCellLook, pressedNumber.isPressed(pressed, number) && 'ringed')}
    tabIndex={pressedNumber.isTabStop(pressed, number) ? 0 : -1}
    onFocus={() => press(number)}
    onKeyDown={event => numberCells.stepped(event, number, event.currentTarget)}>
    {row[measure].display}
  </td>;
};
