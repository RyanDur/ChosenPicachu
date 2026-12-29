import {FC} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {MaybeListing} from './MaybeListing';
import {TypeScriptAloneListing} from './TypeScriptAloneListing';

export const SocketListing: FC = () => useControls().checksWritten === 'maybe'
  ? <MaybeListing/>
  : <TypeScriptAloneListing/>;
