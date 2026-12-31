import {FC} from 'react';
import {repository} from '@navigation';
import {MomentLink} from '@pages/Record';
import {tableTutorials} from '@pages/Demos/Tables/partPages';
import {
  BuildsCarve,
  CarryCarve,
  ConditionCarve,
  DecodingStepCarve,
  EventsCarve,
  ExchangeCarve,
  HistoryCarve,
  MiddlewareCarve,
  MoveReportCarve,
  PreludeCarve,
  RecentTradesCarve,
  ReducerCarve,
  SheetQuestionsCarve,
  TableEventsCarve,
  TableReducerCarve,
  TradeDecoderCarve,
  WalkCaseCarve,
  WalksCarve
} from './carves';
import {OneDirectionLoop} from './OneDirectionLoop';
import {ResultTracksDrawing} from './ResultTracksDrawing';
import {structureParts} from '../structure';
import {practiceAddress} from '@pages/Practice';
import {CarriedLink} from '@navigation/carriedLink';

const eventSourcing = 'https://martinfowler.com/eaaDev/EventSourcing.html';
const customEvent = 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent';
const schemawax = 'https://github.com/michaljanocko/schemawax';
const illegalStates = 'https://fsharpforfunandprofit.com/posts/designing-with-types-making-illegal-states-unrepresentable/';
const sand = 'https://github.com/RyanDur/sand';
const railway = 'https://fsharpforfunandprofit.com/rop/';
const focusOrder = 'https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html';
const statusMessages = 'https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html';
const output = 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output';

export const BehaviorPractice: FC = () =>
  <>
    <h3 className="paragraph bold">What organizing behavior has to solve</h3>
    <p className="paragraph">Behavior splits into what is true and what happened. The state is what is
      true: the order the rows are in, the choice the reader made, the thing being dragged. It holds only what
      the code cannot work out from something else. Events are what happened, so I name them in the past tense:
      lifted, dropped, chosen. ESLint refuses a name with no past form in it, or one whose only past form is a word such
      as <code className="monospaced">let</code>, which can be read two ways, and the review reads the ones it lets
      through. Each event goes to a pure function that takes the current state and returns the next. I keep the state in
      one place, and replacing it is the only way anything on screen changes.</p>
    <p className="paragraph">Without that, state kept in two places drifts apart, and a change on screen has no event to
      explain it.</p>
    <p className="paragraph">ESLint refuses a <code className="monospaced">useState</code> that hands back a setter, so
      state that changes goes through a reducer. A few files keep one: for what an element reports about itself, such
      as the focus; for the element itself, when a callback ref hands it over; for typing that isn’t finished; or for a
      tutorial’s sample, written as the reader would first write it. They are
      on <a className="signpost" href={repository.file('eslint.config.cjs')}>a list in its configuration</a>, each
      with its reason.</p>
    <p className="paragraph">The parts below show the split in this site’s code, then the rules that sit beside it.</p>
    <h3 className="paragraph bold">One reducer, one direction</h3>
    <p className="paragraph">A reducer is the pure function each event goes to, and its type says so: it takes the state
      and an event and returns the state.</p>
    <ReducerCarve/>
    <p className="paragraph">Two events come from the reader’s hands, and one from a server:</p>
    <EventsCarve/>
    <p className="paragraph">The table’s reducer is small reducers combined, and it ignores any event that is not the
      table’s:</p>
    <TableReducerCarve/>
    <p className="paragraph">The market store holds the column order in
      its <code className="monospaced">arrangement</code>, and the address keeps the landed order for links and
      Back. <code className="monospaced">marketReads.columns</code> works out the columns on screen from the store’s
      order, so the screen is drawn from one place.</p>
    <p className="paragraph">AngularJS, in the <MomentLink to="frameworks">2010 moment</MomentLink>, bound model and
      view both ways. I keep one direction, the <MomentLink to="fluxPattern">July 2014 moment</MomentLink>’s
      answer.</p>
    <OneDirectionLoop/>
    <h3 className="paragraph bold">Code that reads as sentences</h3>
    <p className="paragraph">An event is a name for what happened. The state’s type is a name for what is true, and it
      refuses what cannot be.</p>
    <p className="paragraph">Here is what that refusal looks like. A drag carries a column or a row, never both and
      never neither, so <code className="monospaced">Carry</code> takes one of two shapes. In each
      shape, <code className="monospaced">type</code> says whether it is a column or a row,
      and <code className="monospaced">held</code> says which one:</p>
    <CarryCarve/>
    <p className="paragraph">Two booleans, one for a held column and one for a held row, would let the state say both at
      once. The union has no way to say it.</p>
    <p className="paragraph">A sort runs one of two ways, so <code className="monospaced">Direction</code> is those two
      words, <code className="monospaced">'ascending' | 'descending'</code>, and a misspelled direction is an error
      before the page runs. Every field of the table’s state is <code className="monospaced">readonly</code>, so the
      type checker refuses an edit to an old state, and the reducer has to return a new one. The report is missing
      before anything has moved, and the selector that reads it returns
      sand’s <code className="monospaced">Maybe</code>.</p>
    <p className="paragraph">Scott Wlaschin calls this using the type system
      to <a className="signpost" href={illegalStates}>“make illegal states unrepresentable”</a>, a phrase he credits to
      Yaron Minsky.</p>
    <p className="paragraph">Names and types like these let the code read as sentences to the next reader, who was not
      there when I wrote it. I wrote small functions so a condition reads in
      words: <code className="monospaced">has</code>, <code className="monospaced">not</code>, <code className="monospaced">is</code> and <code className="monospaced">notEmpty</code>,
      from my own library, <a className="signpost" href="https://github.com/RyanDur/sand">sand</a>. Each is a line or
      two:</p>
    <PreludeCarve/>
    <p className="paragraph">Here the feedback form asks, in words I would say aloud, whether Enter was pressed on its
      own and no word is still being composed:</p>
    <ConditionCarve/>
    <p className="paragraph">The style sheet asks its questions in the same
      words. <code className="monospaced">:has()</code> asks
      whether an element holds something, <code className="monospaced">:not()</code> turns a question round,
      and <code className="monospaced">:is()</code> asks whether any of a list is true:</p>
    <SheetQuestionsCarve/>
    <p className="paragraph">I would rather the next reader meet a word than work out what
      a <code className="monospaced">!</code> asks. The cost is that they learn sand’s words first.</p>
    <h3 className="paragraph bold">Where the world comes in</h3>
    <p className="paragraph">Not every event starts at the pointer. A reply from a server or a price
      arriving over a socket is an event like any other: it says what happened somewhere else, and the state still
      decides what is true when it arrives.
      The <MomentLink to="ajaxNaming">2005 moment</MomentLink> is where that pattern got its name, Ajax, and
      became ordinary.</p>
    <p className="paragraph">The shell is where the world comes in. A middleware is code the store lets stand
      between an event and the reducer:</p>
    <MiddlewareCarve/>
    <p className="paragraph">The demos page’s middleware holds the socket and the fetches. What arrives becomes an
      event, and it goes to the same reducer a key press reaches:</p>
    <ExchangeCarve/>
    <p className="paragraph">Martin Fowler’s <a className="signpost" href={eventSourcing}>Event Sourcing</a>, in 2005,
      goes further: <a className="signpost" href={eventSourcing}>“Capture all changes to an application state as a
        sequence of events.”</a> It keeps every event, so the history can be replayed. This store keeps only the state
      each event leaves, so it cannot replay anything, but every change still arrives as an event.</p>
    <h3 className="paragraph bold">Trusted at the boundary</h3>
    <p className="paragraph">I like to trust my boundaries. A value from a socket or a fetch is unknown until a decoder
      checks it, so I check it once, where it enters, and the code after that takes it at its type.</p>
    <p className="paragraph"><a className="signpost" href={schemawax}>schemawax</a>, <a className="signpost" href={schemawax}>“Tiny
      typed data decoder”</a>, lets me write the shape once. The decoder checks a value against that shape, and the type
      of whatever passes comes from the decoder, so the check and the type cannot drift apart. Here is the decoder for a
      trade as Coinbase’s feed sends it:</p>
    <TradeDecoderCarve/>
    <p className="paragraph">A trade passes three gates on its way in. The text has to parse, the parsed value has to
      match the decoder, and its price, size and time, which the feed sends as text, have to read as numbers. The last
      gate, <code className="monospaced">toTrade</code>, turns what passed into the page’s
      own <code className="monospaced">Trade</code>. <code className="monospaced">decodeTrade</code> returns
      a <code className="monospaced">Maybe</code>, a trade or nothing, and it is nothing when any gate fails, so the
      reducer only ever sees a trade:</p>
    <DecodingStepCarve/>
    <p className="paragraph">The one place this boundary can throw is <code className="monospaced">JSON.parse</code>,
      and <code className="monospaced">attempt</code>, from sand, turns that throw into nothing.</p>
    <p className="paragraph">The trade is not the only value checked this way. The gallery’s four museums each have a
      decoder of their own, and each response takes its type from its decoder.</p>
    <h3 className="paragraph bold">When something fails</h3>
    <p className="paragraph">A fetch can fail, and I don’t want every step after it to check.
      sand’s <code className="monospaced">Result</code> is either a success or a failure, and its README says the
      failure <a className="signpost" href={sand}>“rides along untouched until you decide what to do with
        it”</a>. <code className="monospaced">map</code> and <code className="monospaced">mBind</code> work on a success
      and let a failure pass.</p>
    <ResultTracksDrawing/>
    <p className="paragraph">Here is <code className="monospaced">recentTrades.load</code>, the request for recent
      trades. It runs three steps: fetch the response, check it against a decoder, turn it into trades. If a step
      fails, the steps after it do not run:</p>
    <RecentTradesCarve/>
    <p className="paragraph">The exchange takes the result
      that <code className="monospaced">recentTrades.load</code> returns. A success goes to the reducer
      as <code className="monospaced">historyArrived</code>. A failure goes two ways: to the reducer
      as <code className="monospaced">historyRefused</code>, which carries no cause, and with its cause to the edge, the
      code that decides what the page says:</p>
    <HistoryCarve/>
    <p className="paragraph">In the React build, the edge turns the failure into a sentence and shows it in a banner.
      The reducer never sees why a step failed.</p>
    <p className="paragraph">Scott Wlaschin’s 2014 talk <a className="signpost" href={railway}>Railway Oriented
      Programming</a> draws the same idea as a railway, with the success track as
      the <a className="signpost" href={railway}>“happy path”</a>.</p>
    <p className="paragraph">The boundary, the types and the two tracks work together. A decoder checks each value where
      it enters, the types refuse what cannot be, and a failure rides its own track to the edge. So everything the
      reducer gets is already true, and nothing in it can fail. It may still hear that a fetch was refused or the feed
      failed, as <code className="monospaced">candlesRefused</code> and <code className="monospaced">feedFailed</code>,
      but never why.</p>
    <h3 className="paragraph bold">The core and the shell</h3>
    <p className="paragraph">The core is functional and the shell is imperative. The functions that move
      from one state to the next are pure, so I test them on their own with no page involved. The shell holds
      the state, listens for events, applies the next state and updates the screen. Requests go out through the same
      path that state changes come in. Change the framework, or remove it, and only the shell changes.
      The <MomentLink to="frameworks">2010 moment</MomentLink> names four frameworks in six years; the core should
      outlast them.</p>
    <p className="paragraph">The <CarriedLink className="signpost" to={tableTutorials.addressOf('resize')}>tables
      demo</CarriedLink> shows the split. Its React build and its plain-script build take the same table store, so the
      same reducer answers both:</p>
    <BuildsCarve/>
    <p className="paragraph">The plain-script build finds its tables by their data attribute and listens for the
      table’s own events, each named for what happened.
      A <a className="signpost" href={customEvent}>CustomEvent</a> is how a page names one:</p>
    <TableEventsCarve/>
    <h3 className="paragraph bold">The platform first</h3>
    <p className="paragraph">The platform comes first here too. The Structure tab’s
      part <CarriedLink className="signpost"
      to={`${practiceAddress.of('Structure')}#${structureParts.elements}`}>From the content to the
        element</CarriedLink> lists what the elements do on their own. A details opens and shuts, a modal dialog holds
      focus, a popover closes on Escape, and a form refuses an empty required field, so I don’t script any of it. The
      browser also provides the back button, scroll restoration and focus order. Rebuilding them in script means
      getting them right a second time, and the <MomentLink to="scriptComponents">2013 moment</MomentLink> lists
      what that cost when pages rebuilt the back button and scroll restoration by hand.</p>
    <p className="paragraph">I give no fallback to a feature every major browser has shipped. Invoker commands, which
      open and close the site’s modal dialogs, have been in all of them since December 2025.
      The <code className="monospaced">closedby</code> attribute, which closes those dialogs on a click outside, reached
      the last of them in December 2026. An older browser leaves the dialog open, and Escape and the dialog’s own button
      still close it. Where a feature hasn’t reached every major browser yet, the page has to work without it.</p>
    <p className="paragraph">Any other behavior the platform lacks, I attach with script. The plain-script build finds
      the element that needs it by a data attribute, like the tables
      demo’s <code className="monospaced">data-drag-sortable</code>, and React uses a component.</p>
    <h3 className="paragraph bold">Every gesture has a key</h3>
    <p className="paragraph">Every pointer action has a keyboard equivalent: what a pointer can drag, the
      arrow keys can move, or the feature is not finished. WCAG requires that all functionality
      is <a className="signpost" href="https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html">“operable through a
        keyboard interface”</a>.</p>
    <p className="paragraph">On the tables demo, an arrow key walks a column or a row: each press moves it one place.
      The table names each walk for what happened:</p>
    <WalksCarve/>
    <p className="paragraph">A walk and a drag that passes a neighbor shove the other columns through one helper, so a
      key and a pointer move them by the same rule:</p>
    <WalkCaseCarve/>
    <p className="paragraph">The focus stays on the column or row being walked, so the next key press reaches it
      again. WCAG 2.4.3 asks that focus
      moves <a className="signpost" href={focusOrder}>“in an order that preserves meaning and operability”</a>.</p>
    <p className="paragraph">The page also says what moved. A sighted reader watches the order change, and a screen
      reader user hears where the column or row went. The report is a
      union. <code className="monospaced">tableReports.move</code> turns it into words with <code
      className="monospaced">unions.caseOf</code>, which reads the
      report’s <code className="monospaced">type</code> and runs the case named for it:</p>
    <MoveReportCarve/>
    <p className="paragraph">Both builds write those words into an <code className="monospaced">output</code> named
      move report. An output is a status, and MDN says a screen reader announces what is posted in
      it <a className="signpost" href={output}>“without requiring that focus is switched away from the controls that
        produce those results”</a>. That is what WCAG 4.1.3 asks of
      a <a className="signpost" href={statusMessages}>status message</a>.</p>
    <h3 className="paragraph bold">The test the state has to pass</h3>
    <p className="paragraph">The test is to read the state on its own. If the data does not say what is
      true without the page open beside it, behavior has leaked into presentation. The other two languages take the
      same test: the HTML makes sense with the styles off, and the class list says what the element needs. Each
      language tells its whole story alone.
      The <MomentLink to="serverRendering">2016 moment</MomentLink> ends on the same point: the work moves, the three
      responsibilities do not.</p>
    <p className="paragraph">Nobody checks the state test by eye. Three gates hold the site to it, and ESLint holds one
      more rule.</p>
    <ul className="practice-list">
      <li className="paragraph">The specs test the core as functions, because it is
        functions. <a className="signpost" href={repository.directory('src/components/DragSortableTable/model/__tests__')}>The
          specs for the table’s model</a> call its code with no page at all: how a sort orders the rows, how the columns
        share the width, and which neighbor gives way to a drag. They run on every pull request that changes code,
        before it can merge.
      </li>
      <li className="paragraph">The journeys test the shell, because it touches the world. They drive the tables by
        pointer and by key in Chromium, and in Firefox and WebKit too where browsers differ, and check the order a
        reader sees and the move report a screen reader hears. One of the repository’s rules for
        journeys reads: <a className="signpost" href={repository.file('.claude/rules/journeys.md')}>“Journeys run as a
          reader who asks for less motion. None is retried, and none is skipped.”</a> A journey’s tags name any other
        browser it runs in.
      </li>
      <li className="paragraph">Every pull request that changes code runs <code className="monospaced">tsc
        -b</code> <a className="signpost" href={repository.file('.github/workflows/checks.yml')}>before it can
          merge</a>, and the check fails on one that lets a forbidden state into a type.
      </li>
    </ul>
    <p className="paragraph">ESLint
      refuses <code className="monospaced">useRef</code>, <code className="monospaced">createRef</code> and <code className="monospaced">forwardRef</code> in
      any file in <code className="monospaced">src</code> but a spec or its support and the files
      on <a className="signpost" href={repository.file('eslint.config.cjs')}>a list in its configuration</a>. A ref
      keeps a value outside the state, where no reducer sees it and no test reads it. A file joins the list for one of
      the four reasons the rules for components give: <a className="signpost" href={repository.file('.claude/rules/components.md')}>“A <code className="monospaced">useRef</code> is
        allowed only (1) to hold a <code className="monospaced">dialog</code> shown as a modal, to show it
        with <code className="monospaced">showModal()</code> or to close it when the page removes it, (2) to read the
        element’s own details, such as its measured size, when nothing else gives them, such as an event, (3) to show or
        hide a popover that no attribute opens in every browser, by <code className="monospaced">showPopover()</code>, <code className="monospaced">hidePopover()</code> or <code className="monospaced">togglePopover()</code>,
        or (4) to show a <code className="monospaced">dialog</code> that is not modal,
        by <code className="monospaced">show()</code>, where a tutorial’s sample calls it, so the page runs what the
        sample shows.”</a> The list itself names the files that hold a <code className="monospaced">useRef</code> today,
      each with its reason. A callback ref, such as <code className="monospaced">Modal</code>’s or the banner’s, is a
      function the lint does not read, so it needs no place on the list. The review holds it to the same four reasons,
      to writing <code className="monospaced">autofocus</code> on a field in a dialog, to moving a field on when the
      address changes, or to giving the focus its next place when a change takes away the control that held it.
      The feedback dialog needs no ref of its own to open or close: its buttons do both with
      invoker commands, <code className="monospaced">closedby</code> closes it on a click outside,
      and <code className="monospaced">Modal</code>’s ref closes it when the page removes it. Its first field has a
      callback ref, which writes the <code className="monospaced">autofocus</code> attribute that React leaves out, so
      the dialog opens on that field.</p>
  </>;
