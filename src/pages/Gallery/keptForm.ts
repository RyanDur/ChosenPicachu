import {Maybe, maybe} from '@ryandur/sand';
import * as schema from 'schemawax';

export type Form = 'search';

const keptKeys = schema.object({optional: {search: schema.string}});

export const keptForm = {
  across: (form: Form, key: string): Partial<Record<Form, string>> => ({[form]: key}),
  keptIn: (state: unknown, form: Form): Maybe<string> => maybe(keptKeys.decode(state)).mBind(kept => maybe(kept[form]))
};
