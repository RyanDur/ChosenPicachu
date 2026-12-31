import {titledFrame} from '../../../../frame/__test_support/titledFrame';

export const liveFrame = {
  found: (): Promise<HTMLIFrameElement> => titledFrame.found('the live table, in vanilla')
};
