type TaggedAction = {readonly type: PropertyKey};

type Member<Action extends TaggedAction, Type> = Action extends TaggedAction
  ? Type extends Action['type'] ? Action : never
  : never;

type UnionKeys<Union> = Union extends unknown ? keyof Union : never;

type FieldCheck<Union> = [Exclude<UnionKeys<Union>, keyof Union>] extends [never] ? true : false;

type ActionFields<Action extends TaggedAction, Type extends Action['type']> = Omit<Member<Action, Type>, 'type'>;

type CreatedAction<Action extends TaggedAction, Type extends Action['type']> = {readonly type: Type} & ActionFields<Action, Type>;

type Creator<Action extends TaggedAction, Type extends Action['type']> = keyof ActionFields<Action, Type> extends never
  ? (nothing?: undefined) => CreatedAction<Action, Type>
  : Partial<ActionFields<Action, Type>> extends ActionFields<Action, Type>
    ? (fields?: ActionFields<Action, Type>) => CreatedAction<Action, Type>
    : (fields: ActionFields<Action, Type>) => CreatedAction<Action, Type>;

type BuildCheck<Action extends TaggedAction, Type> = [Type] extends [Action['type']]
  ? [{readonly type: Type} & ActionFields<Action, Type>] extends [Action] ? true : false
  : false;

type SoundnessCheck<Action extends TaggedAction, Type> = [FieldCheck<Member<Action, Type>>, BuildCheck<Action, Type>];

type RefusalArgument<Action extends TaggedAction, Type> = SoundnessCheck<Action, Type> extends [true, true]
  ? []
  : [losesFieldOrBuildsNoAction: never];

type Actions = {
  creatorsOf: <Action extends TaggedAction = never>() =>
    <Type extends Action['type']>(type: Type, ...refused: RefusalArgument<Action, Type>) => Creator<Action, Type>;
};

const creator = <Type extends PropertyKey>(type: Type, ..._refused: never[]) =>
  <Fields extends object | undefined>(fields?: Fields): {readonly type: Type} & Fields =>
    Object.assign({}, fields, {type});

export const actions: Actions = {creatorsOf: () => creator};
