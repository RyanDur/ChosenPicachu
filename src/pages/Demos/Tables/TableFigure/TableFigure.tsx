import {FC, PropsWithChildren} from 'react';
import '@pages/Demos/LittleWindow.css';
import './TableFigure.css';
import '../TableRoom.css';

type Props = PropsWithChildren<{instruction: string}>;

export const TableFigure: FC<Props> = ({instruction, children}) =>
  <figure className="table-figure table-room full-bleed little-window outlined-card">
    <figcaption className="little-bar captioned-bar">The table
      · {instruction}</figcaption>
    {children}
  </figure>;
