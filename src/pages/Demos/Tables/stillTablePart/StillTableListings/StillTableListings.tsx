import {FC, ReactElement} from 'react';
import {matchOn} from '@ryandur/sand';
import {settingValues} from '@pages/Demos/readerSettings';
import {WorkingCode} from '@pages/Demos/tutorial';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {WorldDial} from '../../WorldDial';
import {DealtStyleSheetListing} from './DealtStyleSheetListing';
import {ReactMarkupListing} from './ReactMarkupListing';
import {ScriptListing} from './ScriptListing';
import {SizedStyleSheetListing} from './SizedStyleSheetListing';
import {VanillaMarkupListing} from './VanillaMarkupListing';
import {workingCode} from './workingCode';

const matchWidths = matchOn([...settingValues.widths]);

export const StillTableListings: FC = () => {
  const {world, widths} = useControls();
  return <>
    <WorldDial/>
    {worldBuild.of(world, {
      react: () => <ReactMarkupListing/>,
      vanilla: () => <VanillaMarkupListing/>
    })}
    {matchWidths(widths, {
      sized: (): ReactElement => <SizedStyleSheetListing/>,
      dealt: (): ReactElement => <DealtStyleSheetListing/>
    }).orNull()}
    <ScriptListing/>
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
