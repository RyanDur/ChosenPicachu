import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {repository} from '@navigation';
import {Tell} from '../../../Recipe';
import {useControls} from '../../../Controls';
import {dials} from '../../../ReaderSettings';
import {Tutorial} from '../../tutorial-pages';
import {useShownTutorial} from '../../useShownTutorial';

const vanillaFileOf: Partial<Record<Tutorial, string>> = {
  menu: 'Frame/Vanilla/table/menus.ts',
  resize: 'Frame/Vanilla/table/resize.ts'
};

export const TheImplementation: FC = () => {
  const {world} = useControls();
  return useShownTutorial().mBind(tutorial => maybe(vanillaFileOf[tutorial])).either(vanilla => {
    const source = dials.world(world, {
      react: () => repository.directory('src/pages/Demos/Tables/Builds'),
      vanilla: () => repository.file(`src/pages/Demos/Tables/${vanilla}`)
    });
    return <Tell>Every block below is carved from the source as it stands, so it cannot drift from the
      build. To read the whole thing in one place, here is <a className="signpost" href={source} target="_blank"
      rel="noreferrer">the implementation</a>.</Tell>;
  }, () => null);
};
