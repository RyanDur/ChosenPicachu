import {Maybe, nothing, Result, some} from '@ryandur/sand';
import {ReplyChange, replyChange} from '@pages/Gallery/museums/replyChange';
import {reducers} from '@components/store';
import {unions} from '@components/unions';

export type MuseumReply<Answer> =
  | {reply: 'unasked'; standing: Maybe<Answer>}
  | {reply: 'asked'; standing: Maybe<Answer>}
  | {reply: 'answered'; answer: Answer}
  | {reply: 'refused'};

type Unasked = Extract<MuseumReply<never>, {reply: 'unasked'}>;
type Question<Answer, Failure> = () => Result.Async<Answer, Failure>;

type MuseumReplies = {
  readonly initial: Unasked;
  readonly reduce: <Answer>(reply: MuseumReply<Answer>, change: ReplyChange<Answer>) => MuseumReply<Answer>;
  readonly standingOf: <Answer>(reply: MuseumReply<Answer>) => Maybe<Answer>;
  readonly awaited: <Answer>(reply: MuseumReply<Answer>) => boolean;
  readonly ask: <Answer, Failure>(
    question: Maybe<Question<Answer, Failure>>,
    dispatch: (change: ReplyChange<Answer>) => void,
    refused: (failure: Failure) => void
  ) => () => void;
};

export const museumReply: MuseumReplies = {
  initial: {reply: 'unasked', standing: nothing()},
  reduce: <Answer>(reply: MuseumReply<Answer>, change: ReplyChange<Answer>): MuseumReply<Answer> =>
    reducers.from<MuseumReply<Answer>, ReplyChange<Answer>>({
      asked: (before): MuseumReply<Answer> => ({reply: 'asked', standing: museumReply.standingOf(before)}),
      answered: (_, {answer}): MuseumReply<Answer> => ({reply: 'answered', answer}),
      refused: (): MuseumReply<Answer> => ({reply: 'refused'}),
      abandoned: (before): MuseumReply<Answer> => ({reply: 'unasked', standing: museumReply.standingOf(before)})
    })(reply, change),
  standingOf: <Answer>(reply: MuseumReply<Answer>): Maybe<Answer> => unions.caseOf(reply, 'reply', {
    unasked: ({standing}): Maybe<Answer> => standing,
    asked: ({standing}): Maybe<Answer> => standing,
    answered: ({answer}): Maybe<Answer> => some(answer),
    refused: (): Maybe<Answer> => nothing()
  }),
  awaited: ({reply}) => reply === 'unasked' || reply === 'asked',
  ask: (question, dispatch, refused) => {
    const abandon = (): void => {
      dispatch(replyChange.abandoned());
    };
    return question
      .map(asked => {
        const {cancel} = asked()
          .onPending(pending => pending && dispatch(replyChange.asked()))
          .onSuccess(answer => dispatch(replyChange.answered(answer)))
          .onFailure(failure => {
            dispatch(replyChange.refused());
            refused(failure);
          });
        return () => {
          cancel();
          abandon();
        };
      })
      .orElse(abandon);
  }
};
