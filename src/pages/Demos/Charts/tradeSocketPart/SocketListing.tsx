import {FC, ReactElement} from 'react';
import {matchOn} from '@ryandur/sand';
import {settingValues} from '../../readerSettings';
import {useControls} from '../../readerSettings/useControls';
import {MaybeListing} from './MaybeListing';
import {TypeScriptAloneListing} from './TypeScriptAloneListing';

const matchCheckWay = matchOn([...settingValues.checkWays]);

export const SocketListing: FC = () => matchCheckWay(useControls().checkWay, {
  maybe: (): ReactElement => <MaybeListing/>,
  'typescript-alone': (): ReactElement => <TypeScriptAloneListing/>
}).orNull();
