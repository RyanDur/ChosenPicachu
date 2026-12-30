import {useCallback, useMemo} from 'react';
import {Maybe, maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {usePage} from '@page/pageWindow';
import {pressedNumber, PressedNumber} from '../../pressedNumber';

export const usePressedNumber = () => {
  const page = usePage();
  const {[pressedNumber.name]: written, keep} = useDecodedSearchParams({[pressedNumber.name]: pressedNumber.decoder});
  const pressed = useMemo(() => maybe(written).mBind(pressedNumber.numberIn), [written]);
  const press = useCallback((number: PressedNumber): void => {
    keep({[pressedNumber.name]: pressedNumber.writtenFrom(number)}, {replace: true});
  }, [keep]);
  const addressedNumber = (): Maybe<PressedNumber> =>
    maybe(new URLSearchParams(page.location.search).get(pressedNumber.name)).mBind(pressedNumber.numberIn);
  return {pressed, addressedNumber, press};
};
