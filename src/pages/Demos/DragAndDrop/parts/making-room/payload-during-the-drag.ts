import {maybe} from '@ryandur/sand';
import {EventsSent} from '../events-sent';
import {ThreeItems} from '../three-items';

const beforeAnyDrag = 'drag an item, and this line says what dragover could read.';

const nothingBack = ({started}: EventsSent): string => maybe(started)
  .map(start => start === 'outside' ? '' : ` The lifted item, ${start.on}, came from our own script.`)
  .map(kept => `dragover read it and got nothing back.${kept}`)
  .orElse('dragover read it and got nothing back.');

const told = ({readDuringTheDrag, sent}: ThreeItems): string => maybe(readDuringTheDrag)
  .map(text => text === '' ? nothingBack(sent) : `dragover read “${text}” from it.`)
  .orElse(beforeAnyDrag);

export const payloadDuringTheDrag = {told};
