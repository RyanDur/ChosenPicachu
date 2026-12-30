import {FC, ReactElement} from 'react';
import {matchOn} from '@ryandur/sand';
import {settingValues} from '../../readerSettings';
import {useControls} from '../../readerSettings/useControls';
import {AsyncResultPastListing} from './AsyncResultPastListing';
import {TypeScriptAlonePastListing} from './TypeScriptAlonePastListing';

const matchRequestWay = matchOn([...settingValues.requestWays]);

export const PastListing: FC = () => matchRequestWay(useControls().requestWay, {
  'async-result': (): ReactElement => <AsyncResultPastListing/>,
  'typescript-alone': (): ReactElement => <TypeScriptAlonePastListing/>
}).orNull();
