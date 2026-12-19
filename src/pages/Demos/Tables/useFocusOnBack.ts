import {useEffect} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page';
import {numberCells} from './numberCells';
import {pressedNumber} from './pressedNumber';

export const useFocusOnBack = (): void => {
  const page = usePage();
  const {key, search} = useLocation();
  const wentBack = useNavigationType() === NavigationType.Pop;
  useEffect(() => {
    if (wentBack) numberCells.followed(maybe(page.document.activeElement), pressedNumber.readFrom(search));
  }, [page, key, search, wentBack]);
};
