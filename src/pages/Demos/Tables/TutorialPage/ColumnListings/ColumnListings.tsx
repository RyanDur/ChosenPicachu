import {FC} from 'react';
import {WorkingCode} from '@pages/Demos/tutorial';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {MarkupListing} from './MarkupListing';
import {ScriptListing} from './ScriptListing';
import {StyleSheetListing} from './StyleSheetListing';
import {workingCode} from './workingCode';

export const ColumnListings: FC = () => {
  const {world} = useControls();
  return <>
    <ScriptListing/>
    <StyleSheetListing/>
    {world === 'vanilla' && <MarkupListing/>}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
