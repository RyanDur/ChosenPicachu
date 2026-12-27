import {Maybe, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';

type HandOff = {readonly to: Maybe<string>; readonly count: number};

type HandedOn = {readonly type: 'handedOn'; readonly to: string};

const initial: HandOff = {to: nothing(), count: 0};

const reduce = reducers.from<HandOff, HandedOn>({
  handedOn: ({count}, {to}): HandOff => ({to: some(to), count: count + 1})
});

export const focusHandOffs = {
  initial, reduce, handedOn: actions.creatorsOf<HandedOn>()('handedOn')
};
