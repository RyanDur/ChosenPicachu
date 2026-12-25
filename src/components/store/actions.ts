type Named = {readonly type: PropertyKey};

type Member<Action extends Named, Type> = Action extends Named
  ? Type extends Action['type'] ? Action : never
  : never;

type Both<Union> = (Union extends unknown ? (member: Union) => void : never) extends (both: infer Each) => void
  ? Each
  : never;

type One<Union> = [Union] extends [Both<Union>] ? true : false;

type FieldsOf<Action extends Named, Type extends Action['type']> = Omit<Member<Action, Type>, 'type'>;

type Created<Action extends Named, Type extends Action['type']> = {readonly type: Type} & FieldsOf<Action, Type>;

type Only<Given, Fields> = Given & Record<Exclude<keyof Given, keyof Fields>, never>;

type Creator<Action extends Named, Type extends Action['type']> = keyof FieldsOf<Action, Type> extends never
  ? () => Created<Action, Type>
  : Partial<FieldsOf<Action, Type>> extends FieldsOf<Action, Type>
    ? <Given extends FieldsOf<Action, Type>>(fields?: Only<Given, FieldsOf<Action, Type>>) => Created<Action, Type>
    : <Given extends FieldsOf<Action, Type>>(fields: Only<Given, FieldsOf<Action, Type>>) => Created<Action, Type>;

type OneAction<Action extends Named, Type> = One<Member<Action, Type>> extends true
  ? []
  : [namesMoreThanOneAction: never];

type Actions = {
  creatorsOf: <Action extends Named>() =>
  <Type extends Action['type']>(type: Type, ...refused: OneAction<Action, Type>) => Creator<Action, Type>;
};

const creator = <Type extends PropertyKey>(type: Type, ..._refused: never[]) =>
  <Fields extends object>(fields?: Fields): {readonly type: Type} & Fields => Object.assign({}, fields, {type});

export const actions: Actions = {creatorsOf: () => creator};
