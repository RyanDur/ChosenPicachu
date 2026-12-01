import scaffold from './frame.html?raw';
import {Sheet} from '../../Stage';

export type FrameStep = {
  sheets: readonly Sheet[];
  html: string;
  scripts?: string;
};

export const framed = ({sheets, html, scripts = ''}: FrameStep): string => scaffold
  .replace('/* the cascade */', () => sheets.map(({css}) => css).join('\n'))
  .replace('<!-- the table as it starts -->', () => html)
  .replace('<!-- the scripts -->', () => scripts);
