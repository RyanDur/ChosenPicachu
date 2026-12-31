import {FC, ReactNode} from 'react';
import {Maybe, nothing, some} from '@ryandur/sand';
import {Choice, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet} from '@components/samples';
import {WorkingCode} from '@pages/Demos/tutorial';
import {Exhibit, ResultNote} from '@pages/Demos/Exhibit';
import {useExhibitStep} from '@pages/Demos/exhibitSteps';
import {ThreeItemsFigure} from '../threeItems/ThreeItemsFigure';
import {ThreeItemsProvider} from '../threeItems/threeItemsState';
import {ThreeItemsBehavior, ThreeItemsBehaviorContext} from '../threeItems/threeItemsBehavior';
import {ChoiceExplanation} from '../choiceExplanation';
import {dragSamples} from '../dragSamples';
import {KeyboardNote} from '../KeyboardNote';
import sortableItemPath from '../SortableList/items/SortableItem/SortableItem.tsx?path';
import dragSortPath from '../dragSort/dragSort.ts?path';
import leftBehindItemPath from '../LeftBehindItem.css?path';
import {DragSourceFading, dragSourceSetting} from './dragSourceSetting';

const behaviors: Record<DragSourceFading, ThreeItemsBehavior> = {
  stays: 'makes room as we hover, leaving the lifted item as it is',
  fades: 'makes room as we hover, fading the lifted item'
};

const explanations: Record<DragSourceFading, ChoiceExplanation> = {
  stays: {
    words: 'stays',
    verdict: 'Lift an item: it stays where it was, and a second, fainter one follows the pointer.',
    how: 'We write nothing. The browser drew the picture, so for the length of the drag there are two of the item.'
  },
  fades: {
    words: 'fades',
    verdict: 'Lift an item: it fades where it was, and the picture under the pointer is the one we follow.',
    how: 'The class is an opacity of nearly nothing. The item puts it on one frame after the drag starts, once the ' +
      'browser has taken its picture, and takes it off when the drag ends.'
  }
};

const choices: Choice<DragSourceFading>[] =
  dragSourceSetting.choices.map(fading => ({words: explanations[fading].words, value: fading}));

const styles: Record<DragSourceFading, Line[]> = {
  stays: [lines.plain('/* none */')],
  fades: lines.marked(dragSamples.leftBehindRule)
};

const scripts: Record<DragSourceFading, Line[]> = {
  stays: [lines.plain('// nothing new')],
  fades: [
    lines.plain('item.ondragstart = (event) => {'),
    lines.plain('  // … as before'),
    ...lines.marked([
      lines.plain('  requestAnimationFrame(() => {'),
      lines.plain('    if (lifted === name) item.classList.add(\'left-behind\');'),
      lines.plain('  });')
    ]),
    lines.plain('};'),
    lines.blank,
    lines.plain('item.ondragend = () => {'),
    lines.plain('  // … as before'),
    ...lines.marked([lines.plain('  item.classList.remove(\'left-behind\');')]),
    lines.plain('};')
  ]
};

const useDragSourceFading = () => useExhibitStep(dragSourceSetting.key, choices, 'fades');

type OptionalAnswer<Answer> = {
  whenThere: (shown: (answer: Answer) => ReactNode) => ReactNode;
};

const optionalAnswerFrom = <Answer,>(answers: Record<DragSourceFading, Maybe<Answer>>) =>
  (fading: DragSourceFading): OptionalAnswer<Answer> => ({
    whenThere: shown => answers[fading].map(shown).orElse(null)
  });

const codeBehind = optionalAnswerFrom<readonly string[]>({
  stays: nothing(),
  fades: some([sortableItemPath, dragSortPath, leftBehindItemPath])
});

const fadingReason = optionalAnswerFrom<string>({
  stays: nothing(),
  fades: some('the item stays in the page and keeps its place, because some browsers end a drag when the item it ' +
    'started from disappears.')
});

export const DragSourceExhibit: FC = () => {
  const {step: fading, choose} = useDragSourceFading();
  const {verdict, how} = explanations[fading];

  return <Exhibit name="The item we lifted">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">The picture under the pointer is taken once, as the drag starts. After that the picture
        and the item are two separate things, so we can restyle the item and the picture keeps its look.</p>
      <p className="paragraph">That leaves a choice. The item can stay as it is, so nothing vanishes while we decide
        where to put it. Or it can fade, so we follow one item and not two.</p>
      <fieldset>
        <legend className="drawn-legend">The item we lifted</legend>
        <PillGlider name="left-behind" choices={choices} chosen={fading}
          onChosen={choose}/>
      </fieldset>
      <ThreeItemsBehaviorContext.Provider value={behaviors[fading]}><ThreeItemsProvider>
        <ThreeItemsFigure/>
        <Snippet label="CSS" lines={styles[fading]}/>
        <Snippet label="TS" lines={scripts[fading]} saysWritten/>
        {codeBehind(fading).whenThere(paths => <WorkingCode paths={paths}/>)}
        <output className="paragraph bold" aria-label="what the lifted item does">{verdict}</output>
        <output aria-label="how the lifted item looks" className="paragraph">{how}</output>
        {fadingReason(fading).whenThere(why => <ResultNote label="Why it fades and does not go:">{why}</ResultNote>)}
        <KeyboardNote/>
      </ThreeItemsProvider></ThreeItemsBehaviorContext.Provider>
    </figure>
    <p className="paragraph">
      <strong className="bold">The item we lifted.</strong> One lifted item, kept in sight or faded where it was.
    </p>
  </Exhibit>;
};
