import {Path} from 'react-router';
import {addressQuery} from '@navigation/searchParams';
import {ChartKind} from '../chartKinds';
import {chartsBook} from '../partPages';
import {chartSetting} from './chartSetting';

export const firstPart = {
  building: (kind: ChartKind): Path => ({
    pathname: chartsBook.address(chartsBook.drawTheChart),
    search: addressQuery.fromChoices({[chartSetting.name]: kind}),
    hash: ''
  })
};
