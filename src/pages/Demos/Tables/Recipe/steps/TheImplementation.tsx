import {FC} from 'react';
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

export const TheImplementation: FC = () => {
  const {world} = useControls();
  return useShownTutorial().mBind(tutorial => maybe(vanillaFileOf[tutorial])).either(vanillaFile => {
    const source = dials.world(world, {
      react: () => repository.directory('src/pages/Demos/Tables/Builds'),
      vanilla: vanillaFile
    });
    return <Tell>Every block below is carved from the source as it stands, so it cannot drift from the
      build. To read the whole thing in one place, here is <a className="signpost" href={source} target="_blank"
      rel="noreferrer">the implementation</a>.</Tell>;
  }, () => null);
};
