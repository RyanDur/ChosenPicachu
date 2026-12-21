import {reducers} from '@components/store';

type Answer = 'copied' | 'refused';

export type DeskCopy = {readonly outcome: 'unasked' | 'asked' | Answer; readonly press: number};

type Asked = {readonly type: 'asked'; readonly press: number};
type Answered = {readonly type: 'answered'; readonly press: number; readonly answer: Answer};
export type DeskCopyChange = Asked | Answered;

const unasked: DeskCopy = {outcome: 'unasked', press: 0};

const reduce = reducers.from<DeskCopy, DeskCopyChange>({
  asked: (_, {press}): DeskCopy => ({outcome: 'asked', press}),
  answered: (copy, {press, answer}): DeskCopy => press === copy.press ? {...copy, outcome: answer} : copy
});

export const deskCopy = {
  unasked,
  reduce,
  asked: (press: number): Asked => ({type: 'asked', press}),
  answered: (press: number, answer: Answer): Answered => ({type: 'answered', press, answer})
};
