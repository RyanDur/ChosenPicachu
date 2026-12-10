import {FC} from 'react';
import {Choice, LegendDrawn, PillGlider} from '@components/PillGlider';
import {Line, lines, Snippet, useExhibitStep, WorkingCode} from '@pages/Demos/Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '@pages/Demos/Exhibit';
import {ThreeItemsWindow} from '../ThreeItemsWindow';
import {ThreeItemsContext} from '../ThreeItemsContext';
import {ThreeItemsBehavior} from '../ThreeItemsBehavior';
import {MakingRoom, makingRoomSetting} from '../making-room';
import {ChangesPlace, changesPlaceSetting} from './changesPlaceSetting';

const behaviors: Record<MakingRoom, Record<ChangesPlace, ThreeItemsBehavior>> = {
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

type Told = {readonly verdict: string; readonly how: string};

const changesPlaceWords: Record<ChangesPlace, string> = {jumps: 'jumps there', slides: 'slides there'};

const makesRoomWords: Record<MakingRoom, string> = {hover: 'as we hover', drop: 'on the drop'};

const told: Record<MakingRoom, Record<ChangesPlace, Told>> = {
  drop: {
    jumps: {verdict: 'Drop an item on another: the new order is there on the next frame.', how: sameAsBefore},
    slides: {
      verdict: 'Drop an item on another: every item whose place changed slides there together.',
      how: 'The list takes its new order at once. Each item that moved takes the class and its own number: its old ' +
        'place minus its new one. An item that moved two places left starts two places to the right.'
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

const choices: Choice<ChangesPlace>[] =
  changesPlaceSetting.choices.map(howItMoves => ({words: changesPlaceWords[howItMoves], value: howItMoves}));

const makesRoomChoices: Choice<MakingRoom>[] =
  (['hover', 'drop'] as const).map(room => ({words: makesRoomWords[room], value: room}));

const theFade: Line[] = [lines.plain('.left-behind {'), lines.plain('  opacity: 0.1%;'), lines.plain('}')];

const styles: Record<ChangesPlace, Line[]> = {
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

const scripts: Record<MakingRoom, Record<ChangesPlace, Line[]>> = {
  drop: {
    jumps: [lines.plain('move(lifted, item.textContent);')],
    slides: [
      lines.plain('move(lifted, item.textContent);'),
      ...lines.marked([
        lines.plain('moved.forEach(item => {'),
        lines.plain('  const from = item.was - item.now;'),
        lines.plain('  item.style.setProperty(\'--starts-places-right\', String(from));'),
        lines.plain('  item.classList.add(\'sliding-in\');'),
        lines.plain('  item.onanimationend = () => item.classList.remove(\'sliding-in\');'),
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
      ...lines.marked([lines.plain('if (past && !item.classList.contains(\'sliding-in\')) {')]),
      lines.plain('  move(lifted, item.textContent);'),
      ...lines.marked([
        lines.plain('  const from = neighborComesFirst ? -1 : 1;'),
        lines.plain('  item.style.setProperty(\'--starts-places-right\', String(from));'),
        lines.plain('  item.classList.add(\'sliding-in\');')
      ]),
      lines.plain('}'),
      lines.blank,
      ...lines.marked([lines.plain('item.onanimationend = () => item.classList.remove(\'sliding-in\');')])
    ]
  }
};

const useChangesPlace = () => useExhibitStep(changesPlaceSetting.key, choices, 'slides');

const useMakingRoom = () => useExhibitStep(makingRoomSetting.key, makesRoomChoices, 'hover');

const theCodeBehind: string[] =
  ['src/pages/Demos/DragAndDrop/sortable-list.css', 'src/pages/Demos/DragAndDrop/slide-starts.ts'];

export const TheNeighborThatSlides: FC = () => {
  const {step: howItMoves, choose} = useChangesPlace();
  const {step: room, choose: chooseRoom} = useMakingRoom();
  const {verdict, how} = told[room][howItMoves];

  return <Exhibit name="The neighbor that slides">
    <figure className="drag-exhibit code-beside-window field">
      <p className="paragraph">When two items trade places, the crossed one is in its new place on the next frame. A
        jump is hard to follow, so we let it slide.</p>
      <p className="paragraph">A keyframe animation does the slide. An <code className="monospaced">@keyframes</code> rule
        names the states an element passes through, and the browser draws the frames between them. Ours names only
        the state the item starts in, one place away, so the browser draws it there and slides it to where it now
        belongs.</p>
      <p className="paragraph">Where it starts is a number of places, such as 1 or -1, kept in a custom property, a
        value the style sheet can read. <code className="monospaced">--base</code> is the gap between two items.</p>
      <section className="two-choices"><LegendDrawn.Provider value={true}>
        <PillGlider label="The list makes room" name="makes-room" choices={makesRoomChoices} chosen={room}
          onChosen={chooseRoom}/>
        <PillGlider label="An item that changes place" name="changes-place" choices={choices} chosen={howItMoves}
          onChosen={choose}/>
      </LegendDrawn.Provider></section>
      <ThreeItemsBehavior.Provider value={behaviors[room][howItMoves]}><ThreeItemsContext>
        <ThreeItemsWindow/>
        <Snippet label="CSS" lines={styles[howItMoves]}/>
        <Snippet label="TS" lines={scripts[room][howItMoves]}/>
        <WorkingCode paths={theCodeBehind}/>
        <Verdict aria-label="what the crossed neighbor does">{verdict}</Verdict>
        <output aria-label="how the crossed neighbor moves" className="paragraph">{how}</output>
        <ResultLine label="The item we lifted:">it fades where it was, as in the part before, so the picture under the
          pointer reads as the item itself.</ResultLine>
        {howItMoves === 'slides' && <ResultLine label="For a reader who asks for less motion:">the site’s reset
          shortens every animation to almost nothing, so the item takes its new place at once.</ResultLine>}
        <ResultLine label="From the keyboard:">nothing yet. Drag and drop has no keyboard events.</ResultLine>
      </ThreeItemsContext></ThreeItemsBehavior.Provider>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The neighbor that slides.</strong> A change of order that lands in one frame, or one the
      eye can follow, as we hover or on the drop.
    </ExhibitFoot>
  </Exhibit>;
};
