import {maybe} from '@ryandur/sand';
import {FeedSettings} from '@components/market';
import scaffold from './frame.html?raw';
import tableRoomCss from '../table-room.css?frame';
import {FrameStyleSheet} from './siteStyleSheets';

type FrameScript = {
  environment: FeedSettings;
  module: string;
};

type FramePieces = {
  title: string;
  sheets: readonly FrameStyleSheet[];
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
