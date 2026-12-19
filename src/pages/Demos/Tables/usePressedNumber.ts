import {useCallback, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {pressedNumber, PressedNumber} from './pressedNumber';

export const usePressedNumber = () => {
  const {[pressedNumber.name]: written, keep} = useDecodedSearchParams({[pressedNumber.name]: pressedNumber.decoder});
  const pressed = useMemo(() => maybe(written).mBind(pressedNumber.numberIn), [written]);
  const press = useCallback((number: PressedNumber): void => {
    if (pressedNumber.writtenFrom(number) === written) return;
    keep({[pressedNumber.name]: pressedNumber.writtenFrom(number)}, {replace: true});
  }, [keep, written]);
  return {pressed, press};
};
