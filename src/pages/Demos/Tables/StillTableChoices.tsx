import {FC} from 'react';
import {ColumnWidthsChoice} from './ColumnWidthsChoice';
import {NumbersChoice} from './NumbersChoice';
import './StillTableChoices.css';

export const StillTableChoices: FC = () =>
  <fieldset className="still-table-choices">
    <legend className="off-screen">the table’s choices</legend>
    <ColumnWidthsChoice/>
    <NumbersChoice/>
  </fieldset>;
