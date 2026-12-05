import {FC, ReactElement} from 'react';
import {maybe} from '@ryandur/sand';
import {repository} from '@navigation';
import {Tell} from '../../../Recipe';
import {useControls} from '../../../Controls';
import {dials} from '../../../ReaderSettings';
import {Tutorial} from '../../tutorial-pages';
import {useShownTutorial} from '../../useShownTutorial';

const vanillaFileOf: Partial<Record<Tutorial, () => string>> = {
  menu: () => repository.file('src/pages/Demos/Tables/Frame/Vanilla/table/menus.ts'),
  resize: () => repository.file('src/pages/Demos/Tables/Frame/Vanilla/table/resize.ts')
};

type Implementation = {
  readonly whenLinked: (show: (source: string) => ReactElement) => ReactElement | null;
};

const useImplementation = (): Implementation => {
  const {world} = useControls();
  const vanillaFile = useShownTutorial().mBind(tutorial => maybe(vanillaFileOf[tutorial]));
  return {
    whenLinked: show => vanillaFile.map(vanilla => show(dials.world(world, {
      react: () => repository.directory('src/pages/Demos/Tables/Builds'),
      vanilla
    }))).orNull()
  };
};

export const TheImplementation: FC = () => useImplementation().whenLinked(source =>
  <Tell>Every block below is carved from the source as it stands, so it cannot drift from the
    build. To read the whole thing in one place, here is <a className="signpost" href={source} target="_blank"
    rel="noreferrer">the implementation</a>.</Tell>);
