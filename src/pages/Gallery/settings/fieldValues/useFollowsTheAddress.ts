import {RefCallback, useCallback, useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';

type Shown = {readonly now: string; readonly before?: string};
type AddressChanged = {readonly type: 'addressChanged'; readonly now: string};

const reduce = reducers.from<Shown, AddressChanged>({
  addressChanged: (shown, {now}): Shown => ({now, before: shown.now})
});
const addressChanged = actions.creatorsOf<AddressChanged>()('addressChanged');

// a browser stops showing a field's default once the field's value has been set, by the reader or by react-dom as it
// draws the field, and react-dom leaves the default of a focused number field as it was
export const useFollowsTheAddress = (now: string): RefCallback<HTMLInputElement> => {
  const [shown, dispatch] = useReducer(reduce, {now});
  if (now !== shown.now) dispatch(addressChanged({now}));
  return useCallback(drawn => {
    maybe(drawn).map(field => {
      if (field.value === shown.before) field.value = shown.now;
    });
  }, [shown]);
};
