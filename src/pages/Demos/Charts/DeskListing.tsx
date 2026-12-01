import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, lines, Piece, PieceCode, PieceNote} from '../Recipe';
import deskSource from './desk.ts?sample';
import useDeskSource from './useDesk.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {maybeTaughtAt} from './maybe-taught';

const runsOnEveryDraw = 'Runs each time the page is drawn.';
const runsOnEveryChange = 'Run when the reader adds, removes or moves a chart, or chooses its period.';

export const DeskListing: FC = () =>
  <AnnotatedListing heading="Script · what it means, and when it runs">
    <Piece>
      <PieceCode><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'export type Seat ='), lines.blank,
        ...carve.unit(deskSource, 'type Omission ='), lines.blank,
        ...carve.unit(deskSource, 'export type LeftOut ='), lines.blank,
        ...carve.unit(deskSource, 'type Seating ='), lines.blank,
        ...carve.unit(deskSource, 'type Reading =')
      ]}/></PieceCode>
      <PieceNote when="Never runs. Types are checked before the script runs, and are gone when it does.">The types. A
        seat is one chart on the desk: which chart it is, and how much time it covers. An omission is something in
        the link the page left out, and why: a name it doesn’t know, a chart named again, a period it doesn’t know,
        or a period for a chart that has none. LeftOut adds one more reason: no chart was seated at all. A seating is
        a seat and the omission its entry earned, if any. A reading is every seat with every omission.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'const seatingOf'), lines.blank,
        ...carve.unit(deskSource, 'const seatedBy'), lines.blank,
        ...carve.unit(deskSource, 'const byTheHour'), lines.blank,
        ...carve.unit(deskSource, 'const periodNamed'), lines.blank,
        ...carve.unit(deskSource, 'const reading'), lines.blank,
        ...carve.unit(deskSource, 'const toldOnce'), lines.blank,
        ...carve.unit(deskSource, 'const sameOmission'), lines.blank,
        ...carve.unit(deskSource, 'const dealt'), lines.blank,
        ...carve.unit(deskSource, 'const leftOut')
      ]}/></PieceCode>
      <PieceNote when={runsOnEveryDraw}>Reads the address. The address is text anyone can type, so we check it before we
        use it. <code className="monospaced">seatingOf</code> hands back a Maybe, which the second step of the <DemoLink
        to={maybeTaughtAt}>Price line part</DemoLink> explains: an entry that names no chart becomes nothing,
        and <code className="monospaced">reading</code> leaves it out. An entry is a chart’s name, with its period
        after a colon when it isn’t the hour. A period given to a chart that has none, or a period the page doesn’t
        know, leaves the chart on the hour, and that is noted too. <code className="monospaced">either</code> takes two
        functions: the first gets the value when the Maybe holds one, the second runs when it holds none. A chart
        named twice is kept once. If nothing is left, the desk gets the price line. Each entry it leaves out is noted
        too, and the page lists them under “What the page left out”. <code
        className="monospaced">sameOmission</code> says whether two omissions tell the reader the same thing: the same
        reason, about the same entry, the same kind of chart, or the same chart with the same period. <code className="monospaced">toldOnce</code> adds an
        omission only when the list doesn’t already hold it, so a link that names candles three times hears about the
        repeat once.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'const entryOf'), lines.blank,
        ...carve.unit(deskSource, 'const written')
      ]}/></PieceCode>
      <PieceNote when={runsOnEveryChange}>Writes the address. Each seat becomes its chart’s name, with
        the period after a colon when the period is not the hour. The seats are joined with commas, in
        order.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'const added'), lines.blank,
        ...carve.unit(deskSource, 'const without'), lines.blank,
        ...carve.unit(deskSource, 'const seated ='), lines.blank,
        ...carve.unit(deskSource, 'const periodChosen')
      ]}/></PieceCode>
      <PieceNote when={runsOnEveryChange}>The four changes. Each takes the seats as they are and hands back the next
        address as text. A new chart goes first, and a chosen period stays with its chart. None of the four changes the
        seats it was given.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="TS" lines={carve.unit(deskSource, 'const absent')}/></PieceCode>
      <PieceNote when={runsOnEveryDraw}>What the + menu offers: the charts that are not on the desk. When every chart
        is on the desk, the page leaves the + button out.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="TS" lines={carve.between(useDeskSource, 'choosePeriod: (kind',
        'desk.seated(from, to, seats)}, options)')}/></PieceCode>
      <PieceNote when={runsOnEveryChange}>Where a change goes. Each one writes the next address and does nothing
        else. The page then reads the address again, through <code className="monospaced">dealt</code>, and draws what
        it says. A swap made while dragging passes replace, so it rewrites the newest address in place, and a drag adds
        no step for Back.</PieceNote>
    </Piece>
  </AnnotatedListing>;
