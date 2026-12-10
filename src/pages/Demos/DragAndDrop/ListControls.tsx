import {FC} from 'react';
import {ControlDials, Copy, Origin, useControls} from '../Controls';
import './ListControls.css';

const listNames: Record<Origin, string> = {keep: '<KeepingList/>', hide: '<HidingList/>'};

const copy: Copy = {
  kind: 'list',
  readout: origin => listNames[origin],
  origin: {
    keep: 'The item you lifted stays put beneath the platform’s drag image, so there are two of it for the length of the drag.',
    hide: 'The item you lifted fades almost away where it was; the drag image under the pointer reads as the real thing.'
  }
};

export const ListControls: FC = () => {
  const {origin} = useControls();
  return <aside aria-label="dials" className="list-dials">
    <ControlDials copy={copy}/>
    <code className="caption monospaced">{copy.readout(origin)}</code>
  </aside>;
};
