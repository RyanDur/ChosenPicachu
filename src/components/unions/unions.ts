import {maybe, Maybe} from '@ryandur/sand';

type TaggedBy<Key extends PropertyKey> = Record<Key, PropertyKey>;

type Case<Union, Key extends PropertyKey, Tag, Answer> = (narrowed: Union & Record<Key, Tag>) => Answer;

type Cases<Union extends TaggedBy<Key>, Key extends PropertyKey, Answer> = {
  [Tag in Union[Key]]: Case<Union, Key, Tag, Answer>
};

type SomeCases<Union extends TaggedBy<Key>, Key extends PropertyKey, Answer> = {
  [Tag in Union[Key]]?: Case<Union, Key, Tag, Answer>
};

type Unions = {
  caseOf: <Union extends TaggedBy<Key>, Key extends PropertyKey, Answer>(
    tagged: Union, key: Key, cases: Cases<Union, Key, Answer>
  ) => Answer;
  someCaseOf: <Union extends TaggedBy<Key>, Key extends PropertyKey, Answer>(
    tagged: Union, key: Key, cases: SomeCases<Union, Key, Answer>
  ) => Maybe<Answer>;
};

export const unions: Unions = {
  caseOf: (tagged, key, cases) => cases[tagged[key]](tagged),
  someCaseOf: <Union extends TaggedBy<Key>, Key extends PropertyKey, Answer>(
    tagged: Union, key: Key, cases: SomeCases<Union, Key, Answer>
  ): Maybe<Answer> => {
    const chosenCase: Case<Union, Key, Union[Key], Answer> | undefined = cases[tagged[key]];
    return maybe(chosenCase).mBind(chosen => maybe(chosen(tagged)));
  }
};
