import {FC} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {AsyncResultPastListing} from './AsyncResultPastListing';
import {TypeScriptAlonePastListing} from './TypeScriptAlonePastListing';

export const PastListing: FC = () => useControls().requestWritten === 'async-result'
  ? <AsyncResultPastListing/>
  : <TypeScriptAlonePastListing/>;
