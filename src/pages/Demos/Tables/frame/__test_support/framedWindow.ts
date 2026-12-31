import {titledFrame} from './titledFrame';

const titled = async (title: string): Promise<Window> => {
  const {contentWindow} = await titledFrame.found(title);
  if (contentWindow) return contentWindow;
  throw new Error(`the frame titled ${title} has no window`);
};

export const framedWindow = {titled};
