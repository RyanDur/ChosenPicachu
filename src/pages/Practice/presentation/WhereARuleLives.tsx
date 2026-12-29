import {FC} from 'react';
import wideFrame from '../drawings/where-a-rule-lives-wide.svg?url&no-inline';
import stackedFrame from '../drawings/where-a-rule-lives-stacked.svg?url&no-inline';
import {windowQueries} from '@page/thePage';
import {practiceDrawings} from '../drawings';
import '../PracticeDrawing.css';

const {wide, stacked} = practiceDrawings.byName['where-a-rule-lives'].sizes;

export const WhereARuleLives: FC = () =>
  <figure className="practice-drawing">
    <picture className="center">
      <source media={windowQueries.phoneHeldUpright} srcSet={stackedFrame}
        width={stacked.width} height={stacked.height}/>
      <img className="drawing" src={wideFrame} width={wide.width} height={wide.height} alt=""/>
    </picture>
    <figcaption className="caption"><strong className="bold">Where a rule lives.</strong> The shared words live
      in <code className="monospaced">src/styles</code>, by concern. A style sheet that only one
      component wears lives in that component’s directory. One that several wear sits above them, as <code
      className="monospaced">Table.css</code> and <code className="monospaced">Header.css</code> do in <code
      className="monospaced">DragSortableTable</code>, whose <code className="monospaced">SortMenu</code> wears <code
      className="monospaced">raised-card</code>, a word from <code className="monospaced">surface</code>.
    </figcaption>
  </figure>;
