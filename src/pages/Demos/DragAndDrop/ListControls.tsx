import {FC} from 'react';
import {ControlDials, Copy, useControls} from '../Controls';
import {capitalized} from '../capitalized';
import './ListControls.css';

const copy: Copy = {
  kind: 'list',
  readout: (origin, motion) => `<Eager${capitalized(origin)}${capitalized(motion)}List/>`,
  origin: {
    keep: 'The item you lifted stays put beneath the platform’s drag image, so there are two of it for the length of the drag.',
    hide: 'The item you lifted fades almost away where it was; the drag image under the pointer reads as the real thing.'
  },
  motion: {
    animated: 'When one item passes another, the crossed item slides to its new place; a lazy list’s reorder on release glides once the drag has ended.',
    static: 'Reorders apply in a single frame; items cut to their new places.'
  }
};

export const ListControls: FC = () => {
  const {origin, motion} = useControls();
  return <aside aria-label="dials" className="list-dials">
    <ControlDials copy={copy}/>
    <code className="caption monospaced">{copy.readout(origin, motion)}</code>
  </aside>;
};
