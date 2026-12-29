import {Address} from '@components/roster';
import {AddressName, draftActions} from './draftActions';
import {drafts} from './drafts';
import {useDraft} from './useDraft';

type AddressDraft = {
  readonly address: Address;
  readonly followsHome: boolean;
  readonly edit: (address: Address) => void;
};

export const useAddressDraft = (name: AddressName): AddressDraft => {
  const {draft, dispatch} = useDraft();
  return {
    address: drafts.addressFor(draft, name),
    followsHome: drafts.followsHome(draft, name),
    edit: address => dispatch(draftActions.addressEdited({name, address}))
  };
};
