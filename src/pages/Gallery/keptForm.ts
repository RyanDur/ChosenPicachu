import {useState} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe, nothing} from '@ryandur/sand';
import * as schema from 'schemawax';
import {useSearchParamsWithNewNames} from '@navigation/search-params';

type Form = 'search' | 'pages';

type Moves = {readonly locationKey: string; readonly moves: number};

const keptKeys = schema.object({optional: {search: schema.string, pages: schema.string}});

const paramsOf: Record<Form, string[]> = {search: ['gallery-search'], pages: ['gallery-page', 'gallery-size']};

const addressKeyOf = (form: Form, params: URLSearchParams): string =>
  paramsOf[form].map(param => maybe(params.get(param)).orElse('')).join(' ');

const useMoves = (): number => {
  const {key} = useLocation();
  const moved = useNavigationType() !== NavigationType.Replace;
  const [seen, setSeen] = useState<Moves>({locationKey: key, moves: 0});
  const now = key === seen.locationKey ? seen : {locationKey: key, moves: moved ? seen.moves + 1 : seen.moves};
  if (now !== seen) setSeen(now);
  return now.moves;
};

export const keptForm = {
  across: (form: Form, key: string): Partial<Record<Form, string>> => ({[form]: key}),
  useKey: (form: Form): string => {
    const {state} = useLocation();
    const params = useSearchParamsWithNewNames();
    const moves = useMoves();
    const sentFromTheForm = useNavigationType() === NavigationType.Pop ? nothing() : maybe(keptKeys.decode(state));
    return sentFromTheForm.mBind(kept => maybe(kept[form]))
      .orElse(`${addressKeyOf(form, params)} ${moves}`);
  }
};
