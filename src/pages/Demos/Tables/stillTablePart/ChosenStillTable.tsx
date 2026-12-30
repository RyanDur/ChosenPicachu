import {FC, useMemo} from 'react';
import {some} from '@ryandur/sand';
import {useControls} from '../../readerSettings/useControls';
import {StillTableBuild} from '../builds/StillTable/StillTableBuild';
import {ReaderChoicesContext} from '../frame';

export const ChosenStillTable: FC = () => {
  const {widths, numbers} = useControls();
  const readerChoices = useMemo(() => some({widths, numbers}), [widths, numbers]);
  return <ReaderChoicesContext value={readerChoices}><StillTableBuild/></ReaderChoicesContext>;
};
