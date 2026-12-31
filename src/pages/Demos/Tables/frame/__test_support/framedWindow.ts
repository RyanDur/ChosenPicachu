import {maybe} from '@ryandur/sand';
import {titledFrame} from './titledFrame';

const titled = async (title: string): Promise<Window> =>
  maybe((await titledFrame.found(title)).contentWindow).orElse(window);

export const framedWindow = {titled};
