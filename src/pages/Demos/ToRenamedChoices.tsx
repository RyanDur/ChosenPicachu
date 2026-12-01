import {FC} from 'react';
import {Navigate} from 'react-router';
import {useRenamedAddress} from '@navigation/search-params';

const renamed: ReadonlyMap<string, string> = new Map([
  ['buckets', 'demos-buckets'],
  ['charts', 'demos-charts']
]);

export const ToRenamedChoices: FC = () =>
  useRenamedAddress(renamed).either(to => <Navigate replace to={to}/>, () => null);
