import {PartLink} from '@pages/Demos/ZIndexDemo';
import {FC} from 'react';

export const ClueOverview: FC = () =>
  <p className="paragraph pretty-wrapped muted-ink">
    Before any code, and before any story, someone needs something. Listen for what they say and name each clue, a
    line of it and what it commits the build to, as taught in the z-index
    part <PartLink part="lets-build-this-feature"/>. The clues
    point at the element to build it with.
  </p>;
