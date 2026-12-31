import {FC} from 'react';
import {Exhibit} from '../../Exhibit';
import {stillExhibitName} from './stillExhibitName';
import {AcceptanceExamples, PartStory, TraderPreview} from '../stories';
import {ChosenStillTable} from './ChosenStillTable';
import '@pages/Demos/ControlRow.css';
import {ColumnWidthsChoice} from './ColumnWidthsChoice';
import {NumbersChoice} from './NumbersChoice';
import './StillTableChoices.css';
import {ColumnWidthsNote} from './ColumnWidthsNote';
import '../StillTableSizing.css';
import {StillTableListings} from './StillTableListings';

const opening = <>
  <p className="paragraph">The sketch crossed two lists: the periods down the side and the measures across the top. The
    table calls a period a lookback, a stretch of time measured back from the newest trade. The measures are how many
    trades arrived, how many were buys and how many were sells, how much bitcoin changed hands, the average price paid
    weighted by volume, which traders call vwap, and how far the price moved.</p>
  <p className="paragraph">We write it with the browser’s own table elements. Each header cell says which way it points:
    down its column, or along its row. From that alone a screen reader can say which lookback and which measure a number
    belongs to, as its reader moves from cell to cell. That takes no script. The line under the table is ours: it
    writes out what a screen reader says, for a reader who isn’t using one. So are the arrow keys, which press the
    next number along.</p>
  <p className="paragraph">One choice is ours: how the columns get their widths. Left alone, the browser sizes each
    column from what is in it, so a longer number widens its column and moves the ones beside it. The control below
    shows both ways.</p>
  <p className="paragraph">Try it with the screen reader your computer already has. On a Mac, Command-F5 starts
    VoiceOver and stops it again. On Windows, Control-Windows-Enter starts Narrator. Move through the table’s cells,
    and each number is read with its lookback and its measure. <a
    className="signpost"
    href="https://support.apple.com/guide/voiceover/webpage-tables-vo27958/mac"
    target="_blank"
    rel="noreferrer">Apple’s guide to tables in VoiceOver</a> and <a
    className="signpost"
    href="https://support.microsoft.com/en-us/windows/complete-guide-to-narrator-e4397a0d-ef4f-b386-d8ae-c172f109bdb1"
    target="_blank"
    rel="noreferrer">Microsoft’s Narrator guide</a> give the keys.</p>
</>;

export const StillTablePart: FC = () => <>
  <PartStory/>
  <AcceptanceExamples/>
  <Exhibit name={stillExhibitName}>{opening}
    <fieldset className="still-table-choices control-row">
      <legend className="off-screen">the table’s choices</legend>
      <ColumnWidthsChoice/>
      <NumbersChoice/>
    </fieldset>
    <ChosenStillTable/><StillTableListings/>
    <ColumnWidthsNote/>
    <p className="paragraph"><strong className="bold">{`${stillExhibitName}.`}</strong> Headers on both axes, and
      columns sized by what is in them or dealt by the style sheet.</p>
  </Exhibit>
  <TraderPreview/>
</>;
