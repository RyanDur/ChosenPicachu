import {FC} from 'react';
import type {Copy} from './copy';
import {DialGroup} from './DialGroup';
import {DialRow} from './DialRow';
import {Reading} from './Reading';
import {useControls} from './useControls';
import {OriginDial} from './OriginDial';

export const ControlDials: FC<{copy: Copy}> = ({copy}) => {
  const {origin} = useControls();
  return <DialGroup>
    <DialRow label="origin">
      <OriginDial name={`${copy.kind}-origin`}/>
      <Reading>{copy.origin[origin]}</Reading>
    </DialRow>
  </DialGroup>;
};
