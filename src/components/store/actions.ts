type Named = {readonly type: PropertyKey};

type Member<Action extends Named, Type> = Action extends Named
  ? Type extends Action['type'] ? Action : never
  : never;

type KeysOfEach<Union> = Union extends unknown ? keyof Union : never;

type KeepsEveryField<Union> = [Exclude<KeysOfEach<Union>, keyof Union>] extends [never] ? true : false;

type FieldsOf<Action extends Named, Type extends Action['type']> = Omit<Member<Action, Type>, 'type'>;

type Created<Action extends Named, Type extends Action['type']> = {readonly type: Type} & FieldsOf<Action, Type>;

type Only<Given, Fields> = Given & Record<Exclude<keyof Given, keyof Fields>, never>;

type AnObjectOf<Action extends Named, Type extends Action['type']> = FieldsOf<Action, Type> & object;

type Creator<Action extends Named, Type extends Action['type']> = keyof FieldsOf<Action, Type> extends never
  ? (nothing?: undefined) => Created<Action, Type>
  : Partial<FieldsOf<Action, Type>> extends FieldsOf<Action, Type>
    ? <Given extends AnObjectOf<Action, Type>>(fields?: Only<Given, FieldsOf<Action, Type>>) => Created<Action, Type>
    : <Given extends AnObjectOf<Action, Type>>(fields: Only<Given, FieldsOf<Action, Type>>) => Created<Action, Type>;

type BuildsAnAction<Action extends Named, Type> = [Type] extends [Action['type']]
  ? [{readonly type: Type} & FieldsOf<Action, Type>] extends [Action] ? true : false
  : false;

type Sound<Action extends Named, Type> = [KeepsEveryField<Member<Action, Type>>, BuildsAnAction<Action, Type>];

type Refused<Action extends Named, Type> = Sound<Action, Type> extends [true, true]
  ? []
  : [losesAFieldOrBuildsNoAction: never];

type Actions = {
  creatorsOf: <Action extends Named = never>() =>
  <Type extends Action['type']>(type: Type, ...refused: Refused<Action, Type>) => Creator<Action, Type>;
};

const creator = <Type extends PropertyKey>(type: Type, ..._refused: never[]) =>
  <Fields extends object | undefined>(fields?: Fields): {readonly type: Type} & Fields =>
    Object.assign({}, fields, {type});

export const actions: Actions = {creatorsOf: () => creator};
