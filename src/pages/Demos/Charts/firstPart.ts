import {Path} from 'react-router';
import {addressQuery} from '@navigation/search-params';
import {ChartKind, readerSettings} from '../ReaderSettings';
import {chartsBook} from './chartsBook';

const buildsKey: keyof typeof readerSettings.decoders = 'demos-builds';

export const firstPart = {
  building: (kind: ChartKind): Path => ({
    pathname: chartsBook.address(chartsBook.drawTheChart),
    search: addressQuery.fromChoices({[buildsKey]: kind}),
    hash: ''
  })
};
