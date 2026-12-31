import {FC} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {useExhibitStep} from '@pages/Demos/exhibitSteps';
import {ThreeItemsFigure} from '../threeItems/ThreeItemsFigure';
import {ThreeItemsProvider} from '../threeItems/threeItemsState';
import {ThreeItemsBehavior, ThreeItemsBehaviorContext} from '../threeItems/threeItemsBehavior';
import {ReorderTiming, reorderTimingChoices, useReorderTiming} from '../reorderTimingPart';
import {ChoiceExplanation} from '../choiceExplanation';
import {dragSamples} from '../dragSamples';
import {animationSamples} from './animationSamples';
import {ReorderAnimation, reorderAnimationSetting} from './reorderAnimationSetting';
import {KeyboardNote} from '../KeyboardNote';

type MoveExplanation = Pick<ChoiceExplanation, 'verdict' | 'how'> & {
  readonly behavior: ThreeItemsBehavior;
  readonly script: Line[];
};

type AnimationExplanation = {
  readonly words: string;
  readonly rules: Line[];
  readonly byTiming: Record<ReorderTiming, MoveExplanation>;
};

const sameAsBefore = 'The order changes and the list is redrawn. Nothing competes with the browser’s drag, and some ' +
  'readers ask for exactly this.';

const explanations: Record<ReorderAnimation, AnimationExplanation> = {
  jumps: {
    words: 'jumps there',
    rules: dragSamples.leftBehindRule,
    byTiming: {
      drop: {
        verdict: 'Drop an item on another: the new order is there on the next frame.',
        how: sameAsBefore,
        behavior: 'moves on the drop, every moved item jumping',
        script: animationSamples.jumpOnDrop
      },
      hover: {
        verdict: 'Drag an item across a neighbor: the neighbor is in its new place on the next frame.',
        how: sameAsBefore,
        behavior: 'makes room as we hover, the crossed neighbor jumping',
        script: animationSamples.jumpOnHover
      }
    }
  },
  slides: {
    words: 'slides there',
    rules: animationSamples.slideRules,
    byTiming: {
      drop: {
        verdict: 'Drop an item on another: every item whose place changed slides there together.',
        how: 'The list takes its new order at once. Each item that moved takes the class and its own number: its old ' +
          'place minus its new one. An item that moved two places left starts two places to the right. A drop made ' +
          'while a slide still runs jumps. The site’s own list switches between two class names so it slides again, ' +
          'as this tab’s slide step shows.',
        behavior: 'moves on the drop, every moved item sliding',
        script: animationSamples.slideOnDrop
      },
      hover: {
        verdict: 'Drag an item across a neighbor: the neighbor slides into the place we left.',
        how: 'The trade itself still happens at once. The crossed item takes the class, starts one place away from where ' +
          'it now sits, and the browser draws the 0.15 seconds between. A sliding item starts under the pointer, so we ' +
          'ignore crossings over it or past it until its slide has ended.',
        behavior: 'makes room as we hover, the crossed neighbor sliding',
        script: animationSamples.slideOnHover
      }
    }
  }
};

const choices: Choice<ReorderAnimation>[] =
  reorderAnimationSetting.choices.map(animation => ({words: explanations[animation].words, value: animation}));

const useReorderAnimation = () => useExhibitStep(reorderAnimationSetting.key, choices, 'slides');

const codePaths: string[] =
  ['src/pages/Demos/DragAndDrop/itemSlide/ItemSlide.css', 'src/pages/Demos/DragAndDrop/itemSlide/slideStarts.ts'];

export const ReorderAnimationExhibit: FC = () => {
  const {step: animation, choose} = useReorderAnimation();
  const {step: timing, choose: chooseTiming} = useReorderTiming();
  const {rules, byTiming} = explanations[animation];
  const {verdict, how, behavior, script} = byTiming[timing];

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
      <ThreeItemsBehaviorContext.Provider value={behavior}><ThreeItemsProvider>
        <ThreeItemsFigure/>
        <Snippet label="CSS" lines={rules}/>
        <Snippet label="TS" lines={script} saysWritten/>
        <WorkingCode paths={codePaths}/>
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
