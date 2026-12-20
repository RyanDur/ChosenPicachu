import {unions} from '@components/unions';

type Answer = 'copied' | 'refused';

export type DeskCopy = {readonly outcome: 'unasked' | 'asked' | Answer; readonly press: number};

type Asked = {readonly type: 'asked'; readonly press: number};
type Answered = {readonly type: 'answered'; readonly press: number; readonly answer: Answer};
export type DeskCopyChange = Asked | Answered;

const unasked: DeskCopy = {outcome: 'unasked', press: 0};

const reduce = (copy: DeskCopy, change: DeskCopyChange): DeskCopy => unions.caseOf(change, 'type', {
  asked: ({press}): DeskCopy => ({outcome: 'asked', press}),
  answered: ({press, answer}): DeskCopy => press === copy.press ? {...copy, outcome: answer} : copy
});

export const deskCopy = {
  unasked,
  reduce,
  asked: (press: number): Asked => ({type: 'asked', press}),
  answered: (press: number, answer: Answer): Answered => ({type: 'answered', press, answer})
};
