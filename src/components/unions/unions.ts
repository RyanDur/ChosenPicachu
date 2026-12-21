import {maybe, Maybe} from '@ryandur/sand';

type Tagged = {readonly type: PropertyKey};

type Case<Union extends Tagged, Type, Answer> = (narrowed: Union & Record<'type', Type>) => Answer;

type Cases<Union extends Tagged, Answer> = {
  readonly [Type in Union['type']]: Case<Union, Type, Answer>
};

type SomeCases<Union extends Tagged, Answer> = {
  readonly [Type in Union['type']]?: Case<Union, Type, Answer>
};

type Unions = {
  caseOf: <Union extends Tagged, Answer>(tagged: Union, cases: Cases<Union, Answer>) => Answer;
  someCaseOf: <Union extends Tagged, Answer>(tagged: Union, cases: SomeCases<Union, Answer>) => Maybe<Answer>;
};

export const unions: Unions = {
  caseOf: <Union extends Tagged, Answer>(tagged: Union, cases: Cases<Union, Answer>): Answer => {
    const type: Union['type'] = tagged.type;
    return cases[type](tagged);
  },
  someCaseOf: <Union extends Tagged, Answer>(tagged: Union, cases: SomeCases<Union, Answer>): Maybe<Answer> => {
    const type: Union['type'] = tagged.type;
    const chosenCase: Case<Union, Union['type'], Answer> | undefined = cases[type];
    return maybe(chosenCase).mBind(chosen => maybe(chosen(tagged)));
  }
};
