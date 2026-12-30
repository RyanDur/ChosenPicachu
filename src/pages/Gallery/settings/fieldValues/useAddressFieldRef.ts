import {RefCallback, useCallback, useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';

type AddressValues = {readonly now: string; readonly before?: string};
type AddressChanged = {readonly type: 'addressChanged'; readonly now: string};

const reduce = reducers.from<AddressValues, AddressChanged>({
  addressChanged: (address, {now}): AddressValues => ({now, before: address.now})
});
const addressChanged = actions.creatorsOf<AddressChanged>()('addressChanged');

// a browser stops showing a field's default once the field's value has been set, by the reader or by react-dom as it
// draws the field, and react-dom leaves the default of a focused number field as it was
export const useAddressFieldRef = (now: string): RefCallback<HTMLInputElement> => {
  const [address, dispatch] = useReducer(reduce, {now});
  if (now !== address.now) dispatch(addressChanged({now}));
  return useCallback(drawn => {
    maybe(drawn).map(field => {
      if (field.value === address.before) field.value = address.now;
    });
  }, [address]);
};
