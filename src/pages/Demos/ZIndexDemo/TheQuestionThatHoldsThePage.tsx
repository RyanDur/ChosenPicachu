import {FC, ReactNode, useCallback, useId, useRef} from 'react';
import * as schema from 'schemawax';
import {maybe, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {Choice, PillGlider} from '@components/PillGlider';
import {useSearchParamsObject} from '@navigation/search-params';
import {Line, lines, Snippet} from '../Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '../Exhibit';
import {LittleButton} from './LittleButton';
import {PartTermLink} from './PartTermLink';
import {zIndexParts} from './part-pages';
import {TextOnThePage} from './TextOnThePage';
import './ZIndexDemo.css';
import './LittleWindow.css';
import './TheQuestionThatHoldsThePage.css';

type Way = 'show' | 'modal';

const popoverPart = zIndexParts.told('why-the-popover-wins').ordinal;
const firstStackingPart = zIndexParts.told('why-third-is-on-top').ordinal;
const lastStackingPart = zIndexParts.told('what-else-forms-a-stacking-context').ordinal;

const ways: Choice<Way>[] = [
  {words: 'show()', value: 'show'},
  {words: 'showModal()', value: 'modal'}
];

type Told = {
  call: string; verdict: string; whatTheCallDid: ReactNode; whereWeMeetIt: string; tabOrder: string; closing: string;
};

const told: Record<Way, Told> = {
  show: {
    call: 'dialog.show();',
    verdict: 'The dialog opens under its button, centered across the page, and overlaps card two.',
    whatTheCallDid: <>show() opens the dialog where we wrote it. The browser’s own rule gives an open dialog position:
      absolute and centers it from side to side, so it leaves the flow and the cards stay where they were. It is still a
      box on the page. It stacks by the rules of <PartTermLink part="why-third-is-on-top">parts {firstStackingPart} to {lastStackingPart}</PartTermLink>,
      and the page around it keeps working.</>,
    whereWeMeetIt: 'A panel that stays open while we keep working, such as a find box.',
    tabOrder: 'the little page, Delete card, then Cancel and Delete, then Open.',
    closing: 'the form with method="dialog" closes the dialog when we press either of its buttons, with no script.'
  },
  modal: {
    call: 'dialog.showModal();',
    verdict: 'The dialog opens in the middle of the window, over both cards, and the page behind it dims.',
    whatTheCallDid: 'showModal() moves the dialog to the top layer and centers it in the window. Behind it the browser draws a backdrop, a box that covers the window, and we style it with ::backdrop. The browser also makes the rest of the page inert: it takes no clicks, and the Tab key passes over it.',
    whereWeMeetIt: 'A question that needs an answer first: confirm a delete, sign in, discard changes.',
    tabOrder: 'Cancel, then Delete. The buttons on the page get no stop until the dialog closes.',
    closing: 'the same form closes it, and so does Escape. The browser then gives focus back to what had it before the dialog opened: Delete card, when we pressed it from the keyboard.'
  }
};

const markup: Line[] = [
  lines.plain('<section class="card one">'),
  lines.plain('  <button>Delete card</button>'),
  ...lines.marked([
    lines.plain('  <dialog aria-labelledby="question">'),
    lines.plain('    <p id="question">Delete this card?</p>'),
    lines.plain('    <form method="dialog">'),
    lines.plain('      <button>Cancel</button>'),
    lines.plain('      <button>Delete</button>'),
    lines.plain('    </form>'),
    lines.plain('  </dialog>')
  ]),
  lines.plain('</section>'),
  lines.plain('<section class="card two">…</section>')
];

const scriptFor = (call: string): Line[] =>
  [lines.plain('// when we press Delete card'), ...lines.marked([lines.plain(call)])];

export const TheQuestionThatHoldsThePage: FC = () => {
  const {'opens-with': named, updateSearchParams} = useSearchParamsObject({'opens-with': schema.string});
  const way = maybe(ways.find(({value}) => value === named)).map(({value}) => value).orElse('show');
  const {call, verdict, whatTheCallDid, whereWeMeetIt, tabOrder, closing} = told[way];
  const dialog = useRef<HTMLDialogElement>(null);
  const questionId = useId();
  const hydrated = useHydrated();

  const open = (): void => {
    maybe(dialog.current).map(shown => way === 'modal' ? shown.showModal() : shown.show());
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
      <p className="paragraph">We open a dialog from script, one of two ways. <code className="monospaced">show()</code> opens
        it as one more box on the page. <code className="monospaced">showModal()</code> opens it in the top layer, the
        layer the popover used in <PartTermLink part="why-the-popover-wins">part {popoverPart}</PartTermLink>, and holds the rest of the page still.</p>
      <p className="caption uppercase" aria-hidden="true">Open the dialog with</p>
      <PillGlider label="Open the dialog with" name="opens-with" choices={ways} chosen={way}
        onChosen={chosen => updateSearchParams({'opens-with': chosen})}/>
      <section className="little-window card hairline-outline rounded-corners">
        <p className="little-bar caption uppercase field hairline-rule-below">The window</p>
        <section className="little-view">
          <section className="little-page tab-stops focus-ringed" aria-label="The little page" tabIndex={0}>
            <TextOnThePage/>
            <section className="plan-blue hairline-outline rounded-corners">
              <header className="words-and-button">
                <LittleButton className="page-button" onClick={open} disabled={not(hydrated)}>Delete card</LittleButton>
                <p className="paragraph">Card one</p>
              </header>
              <dialog key={way} ref={holdsTheDialog} aria-labelledby={questionId}
                className="question veiled plan-mint hairline-outline rounded-corners lifted">
                <p id={questionId} className="paragraph">Delete this card?</p>
                <form method="dialog" className="answers">
                  <LittleButton type="submit">Cancel</LittleButton>
                  <LittleButton type="submit">Delete</LittleButton>
                </form>
              </dialog>
            </section>
            <section className="words-and-button plan-rose hairline-outline rounded-corners">
              <p className="paragraph">Card two</p>
              <LittleButton className="page-button">Open</LittleButton>
            </section>
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup}/>
        <Snippet label="TS" lines={scriptFor(call)}/>
      </section>
      <Verdict aria-label="what the dialog did">{verdict}</Verdict>
      <p className="paragraph">{whatTheCallDid}</p>
      <ResultLine label="Where we meet it:">{whereWeMeetIt}</ResultLine>
      <ResultLine label="Tab order:">{tabOrder}</ResultLine>
      <ResultLine label="Closing:">{closing}</ResultLine>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The question that holds the page.</strong> One dialog, opened two ways. show() leaves
      it in the page, and showModal() lifts it to the top layer.
    </ExhibitFoot>
  </Exhibit>;
};
