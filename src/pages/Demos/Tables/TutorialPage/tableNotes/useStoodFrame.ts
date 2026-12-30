import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../../../readerSettings/useControls';
import {FrameReport, frameReport, useFrameReport} from '../../frame';

export const useStoodFrame = (): Maybe<FrameReport> => {
  const {world} = useControls();
  const {report} = useFrameReport();
  return world === 'vanilla' && frameReport.hasStood(report) ? some(report) : nothing();
};
