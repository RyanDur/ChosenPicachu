import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import deskSource from '../desk/desk.ts?sample';
import useDeskSource from '../desk/useDesk.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {maybeDefinitionAddress} from '../partPages';
import {pieceTimings} from '../pieceTimings';
import periodMenuSource from '../PeriodMenu/PeriodMenu.tsx?sample';
import {PartLink} from '@pages/Demos/ZIndex/partLinks';
import {ClassGloss} from '@pages/Demos/Accordions';

const runsOnEveryDraw = 'Runs each time the page is drawn.';
const runsOnEveryChange = 'Run when the reader adds, removes or moves a chart, or chooses its period.';

const periodMenuRuns = 'Runs when the chart is drawn, and when the reader chooses a period.';

export const DeskListing: FC = () =>
  <AnnotatedListing heading={listingHeadings.script}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'export type Seat ='), lines.blank,
        ...carve.unit(deskSource, 'type Omission ='), lines.blank,
        ...carve.unit(deskSource, 'export type DeskOmission ='), lines.blank,
        ...carve.unit(deskSource, 'type Seating ='), lines.blank,
        ...carve.unit(deskSource, 'type Reading =')
      ]}/></code></pre>
      <PieceNote when={pieceTimings.never}>The types. A
        seat is one chart on the desk: which chart it is, and how much time it covers. An omission is something in
        the link the page left out, and why: a name it doesn’t know, a chart named again, a period it doesn’t know,
        or a period for a chart that has none. DeskOmission adds one more reason: no chart was seated at all. A seating
        is a seat and the omission its entry earned, if any. A reading is every seat with every omission.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'const seatingOf'), lines.blank,
        ...carve.unit(deskSource, 'const seatedBy'), lines.blank,
        ...carve.unit(deskSource, 'const hourlySeating'), lines.blank,
        ...carve.unit(deskSource, 'const periodNamed'), lines.blank,
        ...carve.unit(deskSource, 'const reading'), lines.blank,
        ...carve.unit(deskSource, 'const toldOnce'), lines.blank,
        ...carve.unit(deskSource, 'const sameOmission'), lines.blank,
        ...carve.unit(deskSource, 'const dealt'), lines.blank,
        ...carve.unit(deskSource, 'const omissions')
      ]}/></code></pre>
      <PieceNote when={runsOnEveryDraw}>Reads the address. The address is text anyone can type, so we check it before we
        use it. <code className="monospaced">seatingOf</code> hands back a Maybe, which the <DemoLink
        to={maybeDefinitionAddress}>Open a socket part</DemoLink> explains: an entry that names no chart becomes
        nothing, and <code className="monospaced">reading</code> leaves it out. An entry is a chart’s name, with its
        period after a colon when it isn’t the hour. A period given to a chart that has none, or a period the page
        doesn’t know, leaves the chart on the hour, and that is noted too. <code
        className="monospaced">either</code> takes two functions: the first gets the value when the Maybe holds one, the
        second runs when it holds none. A chart named twice is kept once. If nothing is left, the desk gets the price
        line. Each entry it leaves out is noted too, and the page lists them under “What the page left out”. <code
        className="monospaced">sameOmission</code> says whether two omissions tell the reader the same thing: the same
        reason, about the same entry, the same kind of chart, or the same chart with the same
        period. It chooses with <code
        className="monospaced">unions.caseOf</code>, which takes a value that is one of several cases and a function for
        each case. Here <code className="monospaced">unions.caseOf</code> reads the first omission’s <code
        className="monospaced">type</code>, runs the function for that case with the omission, and hands back what it
        answers. TypeScript refuses <code
        className="monospaced">unions.caseOf</code> when a case has no
        function. <code className="monospaced">toldOnce</code> adds an omission only when the list doesn’t already hold
        it, so a link that names candles three times hears about the repeat once.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'const entryOf'), lines.blank,
        ...carve.unit(deskSource, 'const written')
      ]}/></code></pre>
      <PieceNote when={runsOnEveryChange}>Writes the address. Each seat becomes its chart’s name, with
        the period after a colon when the period is not the hour. The seats are joined with commas, in
        order.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(deskSource, 'const added'), lines.blank,
        ...carve.unit(deskSource, 'const without'), lines.blank,
        ...carve.unit(deskSource, 'const seated ='), lines.blank,
        ...carve.unit(deskSource, 'const periodChosen')
      ]}/></code></pre>
      <PieceNote when={runsOnEveryChange}>The four changes. Each takes the seats as they are and hands back the next
        address as text. A new chart goes first, and a chosen period stays with its chart. None of the four changes the
        seats it was given.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(deskSource, 'const absent')}/></code></pre>
      <PieceNote when={runsOnEveryDraw}>What the + menu offers: the charts that are not on the desk. When every chart
        is on the desk, the page leaves the + button out.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS"
        lines={carve.between(useDeskSource, 'periodOf: (kind', '.orElse(Period.hour),')}/></code></pre>
      <PieceNote when={runsOnEveryDraw}>Which period a chart shows. <code className="monospaced">periodOf</code> finds
        the chart among the seats and reads its period, or gives the hour when the chart is not on the desk.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(useDeskSource, 'choosePeriod: (kind',
        'desk.seated(from, to, seats)}, options)')}/></code></pre>
      <PieceNote when={runsOnEveryChange}>Where a change goes. Each of the four writes the next address and does
        nothing else. The page then reads the address again, through <code className="monospaced">dealt</code>, and
        draws what it says. A drag writes the address once, when the chart is dropped. It passes replace, so it
        rewrites the newest address in place, and a drag adds no step for Back.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(periodMenuSource, 'const spoken')}/></code></pre>
      <PieceNote when={pieceTimings.once}>What a screen reader calls the chart. <code
        className="monospaced">spoken</code> holds a name for each chart that has a period, for words that stay hidden
        on screen.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(periodMenuSource,
        '  const {periodOf, choosePeriod}', '  const hydrated = useHydration();')}/></code></pre>
      <PieceNote when={periodMenuRuns}><code className="monospaced">useDesk()</code> gives the period menu <code
        className="monospaced">periodOf</code>, which reads the chart’s period from the address, and <code
        className="monospaced">choosePeriod</code>, the change that picks a new one. When a reader first arrives, the
        page is already drawn, made when the site was built, and its script hasn’t run yet. Choosing a period needs the
        script, so until then the button is disabled: <code
        className="monospaced">useHydration()</code> answers false until the page’s script first runs, and true from
        then on.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.between(periodMenuSource, '<button', '</Menu>')}/></code></pre>
      <PieceNote when={periodMenuRuns}>The period menu is a popover, the kind of menu taught in the z-index
        part <PartLink part="why-the-popover-wins"/>. It is built from one component, a function that writes a
        piece of the page: <code className="monospaced">Menu</code> writes a menu, as the same part teaches. Each choice
        in it is an li, one item of a list, holding a button, and the
        class <code className="monospaced">choosable</code> gives every button the same
        look. <ClassGloss/> <code className="monospaced">Menu</code> leaves its own look to whatever draws it,
        so <code className="monospaced">PeriodMenu</code> gives it two of the site’s shared
        classes: <code className="monospaced">raised-card</code>, which draws a card with rounded corners and a shadow
        under it, and <code className="monospaced">sub-title</code>, which sets the size of every choice’s
        words.</PieceNote>
    </li>
  </AnnotatedListing>;
