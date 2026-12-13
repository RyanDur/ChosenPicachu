import {FC, PropsWithChildren} from 'react';
import '@pages/Demos/LittleWindow.css';
import './TableWindow.css';

type Instructed = PropsWithChildren<{instruction: string}>;

export const TableWindow: FC<Instructed> = ({instruction, children}) =>
  <figure className="table-window full-bleed little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The table · {instruction}</figcaption>
    {children}
  </figure>;
