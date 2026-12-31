import {settling} from '@components/lichess/__test_support';
import {readerTime} from '@page/pageTime/__test_support';

const stepped = (): ReturnType<typeof readerTime.stepped> => {
  const {passes, ...others} = readerTime.stepped();
  return {...others, passes: settling.after(passes)};
};

export const playersTime = {stepped};
