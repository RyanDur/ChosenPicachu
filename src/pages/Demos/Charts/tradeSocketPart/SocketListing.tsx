import {FC} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {MaybeListing} from './MaybeListing';
import {TypeScriptAloneListing} from './TypeScriptAloneListing';

export const SocketListing: FC = () => useControls().checkWay === 'maybe'
  ? <MaybeListing/>
  : <TypeScriptAloneListing/>;
