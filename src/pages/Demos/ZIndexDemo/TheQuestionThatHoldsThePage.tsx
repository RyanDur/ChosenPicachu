import {ComponentProps, FC, ReactNode, useCallback, useId, useRef} from 'react';
import {maybe} from '@ryandur/sand';
import {Choice, PillGlider} from '@components/PillGlider';
import {DemoButton} from '@pages/Demos/DemoButton';
import {Line, lines, Mdn, Snippet, useExhibitStep} from '../Recipe';
import {Exhibit, ResultLine} from '../Exhibit';
import {PartTermLink} from './PartTermLink';
import {zIndexParts} from './part-pages';
import {TextOnThePage} from './TextOnThePage';
import './ZIndexDemo.css';
import '../LittleWindow.css';
import './TheQuestionThatHoldsThePage.css';
import '@pages/Demos/LittleButton.css';

type Way = 'modal' | 'show';

const popoverPart = zIndexParts.told('why-the-popover-wins').ordinal;
const firstStackingPart = zIndexParts.told('why-third-is-on-top').ordinal;
const lastStackingPart = zIndexParts.told('what-else-forms-a-stacking-context').ordinal;

const ways: Choice<Way>[] = [
  {words: 'show-modal', value: 'modal'},
  {words: 'show()', value: 'show'}
];

type Told = {
  verdict: string; whatTheWayDid: ReactNode; whereWeMeetIt: string; tabOrder: string; closing: string;
};

const told: Record<Way, Told> = {
  show: {
    verdict: 'The dialog opens under its button, centered across the page, and overlaps card two.',
    whatTheWayDid: <>show() opens the dialog where we wrote it. The browser’s own rule gives an open dialog position:
      absolute and centers it from side to side, so it leaves the flow and the cards stay where they were. It is still a
      box on the page. It stacks by the rules
      of <PartTermLink part="why-third-is-on-top">parts {firstStackingPart} to {lastStackingPart}</PartTermLink>, and
      the page around it keeps working. No command opens a dialog as one more box on the page, so this way still needs
      script.</>,
    whereWeMeetIt: 'A panel that stays open while we keep working, such as a find box.',
    tabOrder: 'the little page, Delete card, then Cancel and Delete, then Open.',
    closing: 'the form with method="dialog" closes the dialog when we press either of its buttons, with no script.'
  },
  modal: {
    verdict: 'The dialog opens in the middle of the window, over both cards, and the page behind it dims.',
    whatTheWayDid: <>Pressing a button
      whose <code className="monospaced">command</code> is <code className="monospaced">show-modal</code> moves the
      dialog to the top layer, the layer the popover used
      in <PartTermLink part="why-the-popover-wins">part {popoverPart}</PartTermLink>, and centers it in the window.
      Behind it the browser draws a backdrop, a box that covers the window, and we style it with ::backdrop. The
      browser also makes the rest of the page inert: it takes no clicks, and the Tab key passes over it.</>,
    whereWeMeetIt: 'A question that needs an answer first: confirm a delete, sign in, discard changes.',
    tabOrder: 'Cancel, then Delete. The buttons on the page get no stop until the dialog closes.',
    closing: 'a form with method="dialog" inside the dialog closes it, with no script, when we press either of its buttons, and so does Escape. The browser then gives focus back to what had it before the dialog opened: Delete card, when we pressed it from the keyboard.'
  }
};

const questionAndAnswers: Line[] = [
  lines.plain('    <p id="question">Delete this card?</p>'),
  lines.plain('    <form method="dialog">'),
  lines.plain('      <button>Cancel</button>'),
  lines.plain('      <button>Delete</button>'),
  lines.plain('    </form>')
];

const markup: Record<Way, Line[]> = {
  modal: [
    lines.plain('<section class="card one">'),
    lines.plain('  <p>Card one</p>'),
    ...lines.marked([
      lines.plain('  <button commandfor="delete-this-card" command="show-modal">Delete card</button>'),
      lines.plain('  <dialog id="delete-this-card" aria-labelledby="question">'),
      ...questionAndAnswers,
      lines.plain('  </dialog>')
    ]),
    lines.plain('</section>'),
    lines.plain('<section class="card two">…</section>')
  ],
  show: [
    lines.plain('<section class="card one">'),
    lines.plain('  <p>Card one</p>'),
    lines.plain('  <button>Delete card</button>'),
    ...lines.marked([
      lines.plain('  <dialog aria-labelledby="question">'),
      ...questionAndAnswers,
      lines.plain('  </dialog>')
    ]),
    lines.plain('</section>'),
    lines.plain('<section class="card two">…</section>')
  ]
};

const showScript: Line[] = [lines.plain('// when we press Delete card'), ...lines.marked([lines.plain('dialog.show();')])];

export const TheQuestionThatHoldsThePage: FC = () => {
  const {step: way, choose} = useExhibitStep('demos-opens-with', ways, 'modal');
  const {verdict, whatTheWayDid, whereWeMeetIt, tabOrder, closing} = told[way];
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const questionId = useId();

  const show = (): void => {
    maybe(dialog.current).map(shown => shown.show());
  };
  const opens: Record<Way, ComponentProps<'button'>> = {
    modal: {commandfor: dialogId, command: 'show-modal'},
    show: {onClick: show}
  };

  const holdsTheDialog = useCallback((shown: HTMLDialogElement) => {
    dialog.current = shown;
    return () => shown.close();
  }, []);

  return <Exhibit name="The question that holds the page">
    <figure className="the-question-that-holds-the-page field">
      <p className="paragraph">A modal is a box that asks a question and holds the page until we answer. “Delete this
        card?” is the usual kind. HTML has an element for it, <code className="monospaced">&lt;dialog&gt;</code>, and
        we write it where the question belongs: here, inside card one, after the button that asks.</p>
      <p className="paragraph">We open a dialog one of two ways. A button can open it with no script, through two HTML
        attributes from the <Mdn path="Web/API/Invoker_Commands_API">Invoker
          Commands API</Mdn>: <code className="monospaced">commandfor</code> names the dialog by
        its <code className="monospaced">id</code>, and <code className="monospaced">command</code> says what to do
        with it. With <code className="monospaced">command</code> set to <code className="monospaced">show-modal</code>,
        the button opens the dialog as a modal.</p>
      <p className="paragraph">The other way is a script call, <code className="monospaced">show()</code>, which
        opens the dialog as one more box on the page.</p>
      <p className="caption uppercase" aria-hidden="true">Open the dialog with</p>
      <fieldset>
        <legend className="off-screen">Open the dialog with</legend>
        <PillGlider name="opens-with" choices={ways} chosen={way} onChosen={choose}/>
      </fieldset>
      <section className="little-window card hairline-outline rounded-corners">
        <p className="little-bar caption uppercase field hairline-rule-below">The window</p>
        <section className="little-view">
          <section className="little-page tab-stops focus-ringed" aria-label="The little page" tabIndex={0}>
            <TextOnThePage/>
            <section className="plan-blue hairline-outline rounded-corners">
              <header className="words-and-button wrapping-row">
                <p className="paragraph">Card one</p>
                <DemoButton type="button" {...opens[way]}
                  className="page-button little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">Delete card</DemoButton>
              </header>
              <dialog key={way} ref={holdsTheDialog} id={dialogId} aria-labelledby={questionId}
                className="question veiled mint-raised">
                <p id={questionId} className="paragraph">Delete this card?</p>
                <form method="dialog" className="answers">
                  <DemoButton type="submit" className="little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">Cancel</DemoButton>
                  <DemoButton type="submit" className="little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">Delete</DemoButton>
                </form>
              </dialog>
            </section>
            <section className="words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
              <p className="paragraph">Card two</p>
              <DemoButton type="button" className="page-button little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">Open</DemoButton>
            </section>
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup[way]} saysWritten={way !== 'show'}/>
        {way === 'show' && <Snippet label="TS" lines={showScript} saysWritten/>}
      </section>
      <output className="paragraph bold" aria-label="what the dialog did">{verdict}</output>
      <output aria-label="how the way works" className="paragraph">{whatTheWayDid}</output>
      <ResultLine label="Where we meet it:">{whereWeMeetIt}</ResultLine>
      <ResultLine label="Tab order:">{tabOrder}</ResultLine>
      <ResultLine label="Closing:">{closing}</ResultLine>
    </figure>
    <p className="paragraph">
      <strong className="bold">The question that holds the page.</strong> One dialog, opened two
      ways. <code className="monospaced">show-modal</code> is short
      for <code className="monospaced">command="show-modal"</code>, which lifts it to the top layer with no script,
      and <code className="monospaced">show()</code> leaves it in the page.
    </p>
  </Exhibit>;
};
