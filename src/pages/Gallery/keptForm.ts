import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe, nothing} from '@ryandur/sand';
import * as schema from 'schemawax';
import {useMoves} from './moves';

type Form = 'search' | 'pages';

const keptKeys = schema.object({optional: {search: schema.string, pages: schema.string}});

export const keptForm = {
  across: (form: Form, key: string): Partial<Record<Form, string>> => ({[form]: key}),
  useKey: (form: Form): string => {
    const {state} = useLocation();
    const moves = useMoves();
    const sentFromTheForm = useNavigationType() === NavigationType.Pop ? nothing() : maybe(keptKeys.decode(state));
    return sentFromTheForm.mBind(kept => maybe(kept[form]))
      .orElse(String(moves));
  }
};
