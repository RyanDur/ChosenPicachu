import {actions} from '@components/store';

type Asked = {readonly type: 'asked'};
type Answered<Answer> = {readonly type: 'answered'; readonly answer: Answer};
type Refused = {readonly type: 'refused'};
type Abandoned = {readonly type: 'abandoned'};

export type ReplyChange<Answer> = Asked | Answered<Answer> | Refused | Abandoned;

const change = actions.creatorsOf<Asked | Refused | Abandoned>();

export const replyChange = {
  asked: change('asked'),
  answered: <Answer>({answer}: {readonly answer: Answer}) => actions.creatorsOf<Answered<Answer>>()('answered')({answer}),
  refused: change('refused'),
  abandoned: change('abandoned')
};
