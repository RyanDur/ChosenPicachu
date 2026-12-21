type Named = {readonly type: PropertyKey};

type FieldsOf<Action extends Named, Type extends Action['type']> = Omit<Extract<Action, {readonly type: Type}>, 'type'>;

type Created<Action extends Named, Type extends Action['type']> = {readonly type: Type} & FieldsOf<Action, Type>;

type Creator<Action extends Named, Type extends Action['type']> = keyof FieldsOf<Action, Type> extends never
  ? () => Created<Action, Type>
  : (fields: FieldsOf<Action, Type>) => Created<Action, Type>;

type Actions = {
  creatorsOf: <Action extends Named>() => <Type extends Action['type']>(type: Type) => Creator<Action, Type>;
};

const creator = <Type extends PropertyKey>(type: Type) =>
  <Fields extends object>(fields?: Fields): {readonly type: Type} & Fields => Object.assign({type}, fields);

export const actions: Actions = {creatorsOf: () => creator};
