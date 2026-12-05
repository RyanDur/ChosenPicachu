import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, Piece, PieceCode, PieceNote} from '../../Recipe';
import lineFigureSource from '../DrawTheChart/LineFigure.tsx?sample';
import barSource from '../Bar.tsx?sample';
import pieWedgesSource from '../Pie/PieWedges.tsx?sample';
import {useChosenChart} from './useChosenChart';

const writtenOnEveryTrade = 'Written again on every trade.';
const changesWithItsBucket = 'Changes when a trade lands in its bucket or moves the scale.';

const drawnLine = carve.between(lineFigureSource, '<polyline className="trend',
  'style={{translate: `${newest.x}px ${newest.y}px`}}/>');

const barFace = carve.between(barSource, '<rect className="shape side-face"',
  'style={shapes.placed({x, foot, width, height})}/>');

const turnedWedge = carve.elided(carve.elided(
  carve.between(pieWedgesSource, '<g className="spin"', '`${closing}deg`}}/>'),
  '<svg x={0}', '`${opening}deg`', '…'), '</svg>', '`${closing}deg`', '…');

const LineMarkup: FC = () => <Piece>
  <PieceCode><InkedLines label="HTML" lines={drawnLine}/></PieceCode>
  <PieceNote when={writtenOnEveryTrade}>The polyline is part 1’s, and both it and the dot now also wear <code
    className="monospaced">current-stroke</code>, which takes over the stroke part 1’s <code
    className="monospaced">.trend</code> and <code className="monospaced">.newest-close</code> rules set. The dot’s
    place, which part 1 set with the translate in <code className="monospaced">.newest-close</code>, now arrives in its
    style attribute, from numbers the script works out from live trades.</PieceNote>
</Piece>;

const BarMarkup: FC = () => <Piece>
  <PieceCode><InkedLines label="HTML" lines={barFace}/></PieceCode>
  <PieceNote when={changesWithItsBucket}>The rect itself has not changed. Its four properties still arrive in its style
    attribute.</PieceNote>
</Piece>;

const WedgeMarkup: FC = () => <Piece>
  <PieceCode><InkedLines label="HTML" lines={turnedWedge}/></PieceCode>
  <PieceNote when={writtenOnEveryTrade}>The shapes have not changed. The turn and the two swings still arrive in each
    element’s style attribute.</PieceNote>
</Piece>;

export const ChangedHtml: FC = () => <AnnotatedListing heading="HTML · since part 1">
  {useChosenChart().pick({
    price: () => <LineMarkup/>,
    candles: () => <BarMarkup/>,
    pressure: () => <BarMarkup/>,
    pie: () => <WedgeMarkup/>
  })}
</AnnotatedListing>;
