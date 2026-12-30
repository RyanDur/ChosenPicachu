import {maybe, Maybe} from '@ryandur/sand';

type TaggedValue = {readonly type: PropertyKey};

type Case<Union extends TaggedValue, Type, Answer> = (narrowed: Union & Record<'type', Type>) => Answer;

type Cases<Union extends TaggedValue, Answer> = {
  readonly [Type in Union['type']]: Case<Union, Type, Answer>
};

type SomeCases<Union extends TaggedValue, Answer> = {
  readonly [Type in Union['type']]?: Case<Union, Type, Answer>
};

type Unions = {
  caseOf: <Union extends TaggedValue, Answer>(tagged: Union, cases: Cases<Union, Answer>) => Answer;
  someCaseOf: <Union extends TaggedValue, Answer>(tagged: Union, cases: SomeCases<Union, Answer>) => Maybe<Answer>;
};

export const unions: Unions = {
  caseOf: <Union extends TaggedValue, Answer>(tagged: Union, cases: Cases<Union, Answer>): Answer => {
    const type: Union['type'] = tagged.type;
    return cases[type](tagged);
  },
  someCaseOf: <Union extends TaggedValue, Answer>(tagged: Union, cases: SomeCases<Union, Answer>): Maybe<Answer> => {
    const type: Union['type'] = tagged.type;
    const chosenCase: Case<Union, Union['type'], Answer> | undefined = cases[type];
    return maybe(chosenCase).mBind(chosen => maybe(chosen(tagged)));
  }
};
