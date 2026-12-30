import {Path} from 'react-router';
import {addressQuery} from '@navigation/searchParams';
import {ChartKind} from '../chartKinds';
import {chartsBook} from '../partPages';
import {chartSetting} from './chartSetting';

export const drawingPartAddress = {
  of: (kind: ChartKind): Path => ({
    pathname: chartsBook.address(chartsBook.chartDrawingPart),
    search: addressQuery.fromChoices({[chartSetting.name]: kind}),
    hash: ''
  })
};
