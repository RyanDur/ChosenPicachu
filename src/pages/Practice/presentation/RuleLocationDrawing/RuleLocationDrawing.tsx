import {FC} from 'react';
import wideFrame from '../../rule-location-wide.svg?url&no-inline';
import stackedFrame from '../../rule-location-stacked.svg?url&no-inline';
import {windowQueries} from '@page/pageWindow';
import {practiceDrawings} from '../../practiceDrawings';
import '../../PracticeDrawing.css';

const {wide, stacked} = practiceDrawings.byName['rule-location'].sizes;

export const RuleLocationDrawing: FC = () =>
  <figure className="practice-drawing">
    <picture className="center">
      <source media={windowQueries.phoneHeldUpright} srcSet={stackedFrame}
        width={stacked.width} height={stacked.height}/>
      <img className="drawing" src={wideFrame} width={wide.width} height={wide.height} alt=""/>
    </picture>
    <figcaption className="caption"><strong className="bold">Where a rule lives.</strong> The shared words live
      in <code className="monospaced">src/styles</code>, by concern. A style sheet that only one
      component wears lives in that component’s directory. One that several wear sits above them, as <code
      className="monospaced">Table.css</code> and <code className="monospaced">ColumnHeader.css</code> do in <code
      className="monospaced">DragSortableTable</code>, whose <code className="monospaced">SortMenu</code> wears <code
      className="monospaced">raised-card</code>, a word from <code className="monospaced">surface</code>.
    </figcaption>
  </figure>;
