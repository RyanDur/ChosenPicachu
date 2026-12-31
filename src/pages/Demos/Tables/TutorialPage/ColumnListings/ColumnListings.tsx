import {FC} from 'react';
import {WorkingCode} from '@pages/Demos/tutorial';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {MarkupListing} from './MarkupListing';
import {ScriptListing} from './ScriptListing';
import {StyleSheetListing} from './StyleSheetListing';
import {workingCode} from './workingCode';

export const ColumnListings: FC = () => {
  const {world} = useControls();
  return <>
    <ScriptListing/>
    <StyleSheetListing/>
    {worldBuild.of(world, {react: () => null, vanilla: () => <MarkupListing/>})}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
