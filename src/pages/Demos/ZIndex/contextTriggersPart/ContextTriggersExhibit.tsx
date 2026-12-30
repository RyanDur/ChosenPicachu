import {FC, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {classes} from '@components';
import {Line, lines, Snippet} from '@components/samples';
import {Exhibit} from '../../Exhibit';
import {useControls} from '../../readerSettings/useControls';
import {settingValues, ContextTrigger} from '../../readerSettings';
import '../ZIndex.css';

type TriggerExplanation = {words: string; story: string; whereWeMeetIt: string; rule: string; wornAs: string};

const explanations: Record<ContextTrigger, TriggerExplanation> = {
  nothing: {
    words: 'nothing',
    story: 'Card A wears nothing. It forms no stacking context, so the browser compares the list’s 9999 with card B’s 1 in the page’s context.',
    whereWeMeetIt: 'A plain card in a list or a grid.',
    rule: '.a { }',
    wornAs: ''
  },
  'z-index': {
    words: 'z-index: 1',
    story: 'z-index: 1 forms a stacking context on a positioned box, and on a grid or flex item, which card A is here. position: relative alone forms none. It takes the z-index. The list’s 9999 now counts only inside card A. Card B, also at 1 and later in the code, is drawn over card A.',
    whereWeMeetIt: 'A card raised over its neighbors on hover, or a sticky header given a number.',
    rule: '.a { z-index: 1; }',
    wornAs: 'forms-context'
  },
  opacity: {
    words: 'opacity: 0.9',
    story: 'opacity: 0.9, like any opacity below 1, forms a context, because the browser draws the card as one layer and then fades it. A card that fades in traps its list, and nothing in the style sheet says z-index.',
    whereWeMeetIt: 'A card that fades in, a dimmed or disabled card, or a hover that lightens it.',
    rule: '.a { opacity: 0.9; }',
    wornAs: 'faded'
  },
  transform: {
    words: 'transform: rotate(-1deg)',
    story: 'Any transform forms a context, even translate(0), for the same reason: the card becomes one layer. A card that slides in traps what it holds.',
    whereWeMeetIt: 'A card that slides or scales in, lifts on hover, or is centered with translate.',
    rule: '.a { transform: rotate(-1deg); }',
    wornAs: 'turned'
  },
  isolation: {
    words: 'isolation: isolate',
    story: 'isolation: isolate forms a context and does nothing more. We use it to keep the z-indexes of one part of the page inside it on purpose, instead of as a side effect of opacity or a transform.',
    whereWeMeetIt: 'A component whose z-indexes we want kept to itself.',
    rule: '.a { isolation: isolate; }',
    wornAs: 'isolated'
  }
};

const choices: Choice<ContextTrigger>[] = settingValues.contextTriggers.map(trigger =>
  ({words: explanations[trigger].words, value: trigger}));

const markup: Line[] = [
  lines.plain('<section class="cards">'),
  lines.plain('  <section class="card a">'),
  lines.plain('    Card A'),
  lines.plain('    <ul class="list">…</ul>'),
  lines.plain('  </section>'),
  lines.plain('  <section class="card b">Card B</section>'),
  lines.plain('</section>')
];

const rulesFor = (trigger: ContextTrigger): Line[] => [
  lines.plain('.cards { display: grid; }'),
  ...lines.marked([lines.plain(explanations[trigger].rule)]),
  lines.plain('.b { position: relative; z-index: 1; }'),
  lines.plain('.list { position: absolute; z-index: 9999; }')
];

export const ContextTriggersExhibit: FC = () => {
  const {wears: trigger, change} = useControls();
  const drawingName = useId();
  const {story, whereWeMeetIt, wornAs} = explanations[trigger];
  const formsAContext = trigger !== 'nothing';

  return <Exhibit name="What card A wears">
    <figure className="code-beside-drawing field">
      <fieldset>
        <legend className="drawn-legend">Card A wears</legend>
        <PillGlider name="wears" choices={choices} chosen={trigger}
          onChosen={wears => change({wears})}/>
      </fieldset>
      <p className="paragraph">{story}</p>
      <dl className="where-we-meet-it">
        <dt className="caption uppercase">Where we meet it</dt>
        <dd className="paragraph">{whereWeMeetIt}</dd>
      </dl>
      <section className="beside">
        <Snippet label="HTML" lines={markup}/>
        <Snippet label="CSS" lines={rulesFor(trigger)} saysWritten/>
      </section>
      <section className="beside">
        <p className="caption uppercase" id={drawingName}>What the browser draws</p>
        <section className="nesting-drawing muted-dashed-outline rounded-corners" aria-labelledby={drawingName}>
          <section className={classes.of('nested-card shorter card rounded-corners plan-blue', wornAs,
            formsAContext ? 'ink-dashed-outline' : 'hairline-edged')}>
            {formsAContext ? 'Card A · a context' : 'Card A · no context'}
            <ul className="list listed card hairline-edged rounded-corners plan-mint">
              <li>List · 9999</li>
            </ul>
          </section>
          <section className="card-b nested-card taller card hairline-edged rounded-corners plan-rose">
            Card B · z-index: 1
          </section>
        </section>
        <output className="paragraph bold" aria-label="what the browser drew">{formsAContext
          ? 'The list drops under card B. Card A now forms a stacking context.'
          : 'The list opens over card B. Card A forms no stacking context.'}</output>
      </section>
    </figure>
    <p className="paragraph">
      <strong className="bold">What card A wears.</strong> Start with nothing, then give card A one property and see
      where its list opens.
    </p>
  </Exhibit>;
};
