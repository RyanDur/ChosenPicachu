import {useCallback, useMemo} from 'react';
import {Maybe, maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {Measures} from '@components/market/lookbacks';
import {usePage} from '@page/pageWindow';
import {pressedNumber, PressedNumber} from '../../pressedNumber';

export const usePressedNumber = () => {
  const page = usePage();
  const {[pressedNumber.name]: written, keep} = useDecodedSearchParams({[pressedNumber.name]: pressedNumber.decoder});
  const pressed = useMemo(() => maybe(written).mBind(pressedNumber.namedIn), [written]);
  const press = useCallback((number: PressedNumber): void => {
    keep({[pressedNumber.name]: pressedNumber.writtenFrom(number)}, {replace: true});
  }, [keep]);
  const addressedNumber = (): Maybe<PressedNumber> =>
    maybe(new URLSearchParams(page.location.search).get(pressedNumber.name)).mBind(pressedNumber.namedIn);
  const saidAmong = (rows: readonly Measures[]): Maybe<string> =>
    pressed.mBind(number => pressedNumber.saidOf(number, rows));
  return {pressed, addressedNumber, press, saidAmong};
};
