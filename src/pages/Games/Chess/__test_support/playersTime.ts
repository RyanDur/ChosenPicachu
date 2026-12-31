import {settling} from '@__test_support/settling';
import {readerTime} from '@page/pageTime/__test_support';

const stepped = (): ReturnType<typeof readerTime.stepped> => {
  const {passes, ...others} = readerTime.stepped();
  return {...others, passes: settling.after(passes)};
};

export const playersTime = {stepped};
