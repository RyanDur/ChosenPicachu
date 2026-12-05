import {FC} from 'react';
import {classNames} from '@components';
import {controlRowLook} from '@pages/Demos/controlRowLook';
import '@pages/Demos/ControlRow.css';
import {ColumnWidthsChoice} from './ColumnWidthsChoice';
import {NumbersChoice} from './NumbersChoice';
import './StillTableChoices.css';

export const StillTableChoices: FC = () =>
  <fieldset className={classNames('still-table-choices', controlRowLook)}>
    <legend className="off-screen">the table’s choices</legend>
    <ColumnWidthsChoice/>
    <NumbersChoice/>
  </fieldset>;
