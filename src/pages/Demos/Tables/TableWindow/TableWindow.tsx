import {FC, PropsWithChildren} from 'react';
import '@pages/Demos/LittleWindow.css';
import './TableWindow.css';
import '../table-room.css';

type Instructed = PropsWithChildren<{instruction: string}>;

export const TableWindow: FC<Instructed> = ({instruction, children}) =>
  <figure className="table-window table-room full-bleed little-window outlined-card">
    <figcaption className="little-bar captioned-bar">The table
      · {instruction}</figcaption>
    {children}
  </figure>;
