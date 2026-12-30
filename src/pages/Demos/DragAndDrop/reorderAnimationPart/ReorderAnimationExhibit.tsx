import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {useExhibitStep} from '@pages/Demos/exhibitSteps';
import {ThreeItemsFigure} from '../threeItems/ThreeItemsFigure';
import {ThreeItemsProvider} from '../threeItems/threeItemsState';
import {ThreeItemsBehavior, ThreeItemsBehaviorContext} from '../threeItems/threeItemsBehavior';
import {ReorderTiming, reorderTimingChoices, useReorderTiming} from '../reorderTimingPart';
import {ChoiceExplanation} from '../choiceExplanation';
import {ReorderAnimation, reorderAnimationSetting} from './reorderAnimationSetting';
import {KeyboardNote} from '../KeyboardNote';

const behaviors: Record<ReorderTiming, Record<ReorderAnimation, ThreeItemsBehavior>> = {
  hover: {
    jumps: 'makes room as we hover, the crossed neighbor jumping',
    slides: 'makes room as we hover, the crossed neighbor sliding'
  },
  drop: {
    jumps: 'moves on the drop, every moved item jumping',
    slides: 'moves on the drop, every moved item sliding'
  }
};

const sameAsBefore = 'The order changes and the list is redrawn. Nothing competes with the browser’s drag, and some ' +
  'readers ask for exactly this.';

const reorderAnimationWords: Record<ReorderAnimation, string> = {jumps: 'jumps there', slides: 'slides there'};

const explanations: Record<ReorderTiming, Record<ReorderAnimation, Pick<ChoiceExplanation, 'verdict' | 'how'>>> = {
  drop: {
    jumps: {verdict: 'Drop an item on another: the new order is there on the next frame.', how: sameAsBefore},
    slides: {
      verdict: 'Drop an item on another: every item whose place changed slides there together.',
      how: 'The list takes its new order at once. Each item that moved takes the class and its own number: its old ' +
        'place minus its new one. An item that moved two places left starts two places to the right. A drop made ' +
        'while a slide still runs jumps. The site’s own list switches between two class names so it slides again, ' +
        'as this tab’s slide step shows.'
    }
  },
  hover: {
    jumps: {
      verdict: 'Drag an item across a neighbor: the neighbor is in its new place on the next frame.',
      how: sameAsBefore
    },
    slides: {
      verdict: 'Drag an item across a neighbor: the neighbor slides into the place we left.',
      how: 'The trade itself still happens at once. The crossed item takes the class, starts one place away from where ' +
      'it now sits, and the browser draws the 0.15 seconds between. A sliding item starts under the pointer, so we ' +
      'ignore crossings over it or past it until its slide has ended.'
    }
  }
};

const choices: Choice<ReorderAnimation>[] =
  reorderAnimationSetting.choices.map(animation => ({words: reorderAnimationWords[animation], value: animation}));

const theFade: Line[] = [lines.plain('.left-behind {'), lines.plain('  opacity: 0.1%;'), lines.plain('}')];

const styles: Record<ReorderAnimation, Line[]> = {
  jumps: theFade,
  slides: [
    ...theFade,
    lines.blank,
    ...lines.marked([
      lines.plain('@keyframes slide-in {'),
      lines.plain('  from {'),
      lines.plain('    transform: translateX(calc('),
      lines.plain('      var(--starts-places-right)'),
      lines.plain('      * (100% + var(--base))'),
      lines.plain('    ));'),
      lines.plain('  }'),
      lines.plain('}'),
      lines.blank,
      lines.plain('.sliding-in {'),
      lines.plain('  animation-name: slide-in;'),
      lines.plain('  animation-duration: 0.15s;'),
      lines.plain('  animation-timing-function: ease-out;'),
      lines.plain('}')
    ]),
    lines.blank,
    lines.plain('/* the site’s reset */'),
    lines.plain('@media (prefers-reduced-motion: reduce) {'),
    lines.plain('  * {'),
    lines.plain('    animation-duration: 0.01ms !important;'),
    lines.plain('    animation-iteration-count: 1 !important;'),
    lines.plain('  }'),
    lines.plain('}')
  ]
};

const scripts: Record<ReorderTiming, Record<ReorderAnimation, Line[]>> = {
  drop: {
    jumps: [lines.plain('move(lifted, item.textContent);')],
    slides: [
      lines.plain('move(lifted, item.textContent);'),
      ...lines.marked([
        lines.plain('moved.forEach(({element, was, now}) => {'),
        lines.plain('  const from = was - now;'),
        lines.plain('  element.style.setProperty(\'--starts-places-right\', String(from));'),
        lines.plain('  element.classList.add(\'sliding-in\');'),
        lines.plain('  element.onanimationend = () => element.classList.remove(\'sliding-in\');'),
        lines.plain('});')
      ])
    ]
  },
  hover: {
    jumps: [
      lines.plain('if (past) {'),
      lines.plain('  move(lifted, item.textContent);'),
      lines.plain('}')
    ],
    slides: [
      ...lines.marked([
        lines.plain('// made once, beside the list'), lines.plain('const sliding = new Set();'), lines.blank,
        lines.plain('// in ondragover: the held item, the crossed one and every item between'),
        lines.plain('const [first, last] = [order.indexOf(lifted), order.indexOf(item.textContent)].sort((a, b) => a - b);'),
        lines.plain('const inTheWay = order.slice(first, last + 1).map(name => itemFor[name]);'),
        lines.plain('if (past && !inTheWay.some(each => sliding.has(each))) {')
      ]),
      lines.plain('  move(lifted, item.textContent);'),
      ...lines.marked([
        lines.plain('  const from = neighborComesFirst ? -1 : 1;'),
        lines.plain('  item.style.setProperty(\'--starts-places-right\', String(from));'),
        lines.plain('  item.classList.add(\'sliding-in\');'),
        lines.plain('  sliding.add(item);')
      ]),
      lines.plain('}'),
      lines.blank,
      ...lines.marked([
        lines.plain('item.onanimationend = () => {'),
        lines.plain('  item.classList.remove(\'sliding-in\');'),
        lines.plain('  sliding.delete(item);'),
        lines.plain('};')
      ])
    ]
  }
};

const useReorderAnimation = () => useExhibitStep(reorderAnimationSetting.key, choices, 'slides');

const theCodeBehind: string[] =
  ['src/pages/Demos/DragAndDrop/itemSlide/ItemSlide.css', 'src/pages/Demos/DragAndDrop/itemSlide/slideStarts.ts'];

export const ReorderAnimationExhibit: FC = () => {
  const {step: animation, choose} = useReorderAnimation();
  const {step: timing, choose: chooseTiming} = useReorderTiming();
  const {verdict, how} = explanations[timing][animation];

  return <Exhibit name="The neighbor that slides">
    <figure className="drag-exhibit code-beside-window field two-choices">
      <p className="paragraph">When the order changes, every item that moved is in its new place on the next frame. A
        jump is hard to follow, so we let it slide.</p>
      <p className="paragraph">A keyframe animation does the slide.
        An <code className="monospaced">@keyframes</code> rule names the states an element passes through, and the
        browser draws the frames between them. Ours names only the state the item starts in, where it was, so the
        browser draws it there and slides it to where it now belongs.</p>
      <p className="paragraph">Where it starts is a number of places away, such as 1, -1 or -2, kept in a custom
        property, a value the style sheet can read. <code className="monospaced">--base</code> is the gap between two
        items.</p>
      <fieldset className="choice">
        <legend className="drawn-legend">The list makes room</legend>
        <PillGlider name="makes-room" choices={reorderTimingChoices} chosen={timing}
          onChosen={chooseTiming}/>
      </fieldset>
      <fieldset className="choice">
        <legend className="drawn-legend">An item that changes place</legend>
        <PillGlider name="changes-place" choices={choices} chosen={animation}
          onChosen={choose}/>
      </fieldset>
      <ThreeItemsBehaviorContext.Provider value={behaviors[timing][animation]}><ThreeItemsProvider>
        <ThreeItemsFigure/>
        <Snippet label="CSS" lines={styles[animation]}/>
        <Snippet label="TS" lines={scripts[timing][animation]} saysWritten/>
        <WorkingCode paths={theCodeBehind}/>
        <output className="paragraph bold" aria-label="what the moved items do">{verdict}</output>
        <output aria-label="how the moved items move" className="paragraph">{how}</output>
        <ResultNote label="The item we lifted:">it fades where it was, as in the part before, so the picture under the
          pointer reads as the item itself.</ResultNote>
        {animation === 'slides' && <ResultNote label="For a reader who asks for less motion:">the site’s reset
          shortens every animation to almost nothing, so the item takes its new place at once.</ResultNote>}
        <KeyboardNote/>
      </ThreeItemsProvider></ThreeItemsBehaviorContext.Provider>
    </figure>
    <p className="paragraph">
      <strong className="bold">The neighbor that slides.</strong> A change of order that lands in one frame, or one the
      eye can follow, as we hover or on the drop.
    </p>
  </Exhibit>;
};
