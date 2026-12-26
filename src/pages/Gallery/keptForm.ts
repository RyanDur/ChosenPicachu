import {Maybe, maybe} from '@ryandur/sand';
import * as schema from 'schemawax';

export type Form = 'search' | 'pages';

const keptKeys = schema.object({optional: {search: schema.string, pages: schema.string}});

export const keptForm = {
  across: (form: Form, key: string): Partial<Record<Form, string>> => ({[form]: key}),
  in: (state: unknown, form: Form): Maybe<string> => maybe(keptKeys.decode(state)).mBind(kept => maybe(kept[form]))
};
