import {FC} from 'react';
import {WorkingCode} from '@pages/Demos/tutorial';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {tablesBook} from '../../partPages';
import {WorldDial} from '../../WorldDial';
import {ScriptListing} from './ScriptListing';
import {StyleSheetListing} from './StyleSheetListing';
import {workingCode} from './workingCode';

export const LiveTableListings: FC = () => {
  const {world} = useControls();
  return <>
    <WorldDial/>
    <ScriptListing/>
    <StyleSheetListing/>
    {worldBuild.of(world, {
      react: () => null,
      vanilla: () => <p className="paragraph">HTML: as part {tablesBook.ordinalOf('the-still-table')} left it, but for
        the table’s name and the class <code className="monospaced">ticking</code>, which the marks hang on. The cells
        hold a dash until the first numbers are written, and the HTML says nothing about which way a number moved. The
        path of a trade and the bar’s words are the page’s, above the frame.</p>
    })}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
