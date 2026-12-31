import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote} from '../../../tutorial/AnnotatedListing';
import lineFigureSource from '../../chartDrawingPart/LineFigure/LineFigure.tsx?sample';
import barSource from '../../Bar.tsx?sample';
import pieWedgesSource from '../../Pie/PieWedges/PieWedges.tsx?sample';
import {useChosenChart} from '../../chosenChart';
import {chartsBook} from '../../partPages';
import {ClassGloss} from '@pages/Demos/Accordions';

const drawingPartNumber = chartsBook.ordinalOf('draw-the-chart');

const writtenOnEveryTrade = 'Written again on every trade.';
const changesWithItsBucket = 'Changes when a trade lands in its bucket or moves the scale.';
const newestCloseTiming = 'Changes when a trade changes the newest close or moves the scale.';

const drawnLine = carve.between(lineFigureSource, '<line className="drawn drawn-line dashed-drawn"',
  'style={{translate: `${newest.x}px ${newest.y}px`}}/>');

const barFace = carve.between(barSource, '<rect className="shape side-face"',
  'style={shapes.placed({x, foot, width, height})}/>');

const turnedWedge = carve.elided(carve.elided(carve.elided(
  carve.between(pieWedgesSource, '<g className="spin"', '</g>'),
  '<svg x={0}', '`${opening}deg`', '…'), '</svg>', '`${closing}deg`', '…'), '</svg>', '</g>', '…');

const LineMarkup: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="HTML" lines={drawnLine}/></code></pre>
  <PieceNote when={newestCloseTiming}>The three shapes are part {drawingPartNumber}’s. <ClassGloss/> Shared
    classes now carry their
    strokes: <code className="monospaced">drawn</code>, <code className="monospaced">drawn-line</code> and <code
    className="monospaced">dashed-drawn</code> on the dashed line, in place of part {drawingPartNumber}’s <code
    className="monospaced">.first-close</code>, and <code className="monospaced">current-stroke</code> on the polyline
    and the dot, in place of the strokes <code className="monospaced">.trend</code> and <code
    className="monospaced">.newest-close</code> set. The dot’s place, which part {drawingPartNumber} set with the
    translate in <code
    className="monospaced">.newest-close</code>, now arrives in its style attribute, from numbers the script works out
    from live trades.</PieceNote>
</li>;

const BarMarkup: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="HTML" lines={barFace}/></code></pre>
  <PieceNote when={changesWithItsBucket}>The rect itself has not changed. Its four properties still arrive in its style
    attribute.</PieceNote>
</li>;

const WedgeMarkup: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="HTML" lines={turnedWedge}/></code></pre>
  <PieceNote when={writtenOnEveryTrade}>The shapes have not changed. The turn and the two swings still arrive in each
    element’s style attribute.</PieceNote>
</li>;

export const HtmlListing: FC = () => <AnnotatedListing heading={`HTML · since part ${drawingPartNumber}`}>
  {useChosenChart().pick({
    price: () => <LineMarkup/>,
    candles: () => <BarMarkup/>,
    pressure: () => <BarMarkup/>,
    pie: () => <WedgeMarkup/>
  })}
</AnnotatedListing>;
