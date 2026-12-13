import {maybe} from '@ryandur/sand';
import {Exchange} from '@pages/Demos/Market';
import scaffold from './frame.html?raw';
import tableRoomCss from '../table-room.css?frame';
import {Sheet} from '../../Stage';

type FrameScript = {
  environment: Exchange;
  module: string;
};

type FramePieces = {
  title: string;
  sheets: readonly Sheet[];
  html: string;
  script?: FrameScript;
};

const tagsFor = ({environment, module}: FrameScript): string =>
  `<script>window.__environment = ${JSON.stringify(environment)};</script>\n<script type="module">${module}</script>`;

export const frameScaffold = {
  document: ({title, sheets, html, script}: FramePieces): string => scaffold
    .replace('<!-- the title -->', () => title)
    .replace('/* the cascade */', () => [tableRoomCss, ...sheets.map(({css}) => css)].join('\n'))
    .replace('<!-- the table as it starts -->', () => html)
    .replace('<!-- the scripts -->', () => maybe(script).map(tagsFor).orElse(''))
};
