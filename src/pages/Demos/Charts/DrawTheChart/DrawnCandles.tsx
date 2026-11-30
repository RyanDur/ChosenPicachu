import {FC} from 'react';
import {classNames} from '@components';
import {AnnotatedListing, InkedLines, Piece, PieceCode, PieceNote, WorkingCode} from '../../Recipe';
import {Verdict} from '../../Exhibit';
import {Bar} from '../Bar';
import {barDepth} from '../bar-depth';
import {Place, shapes} from '../shapes';
import {sideOf} from '../sides';
import {handDrawnCandles} from './hand-drawn-candles';
import {printed} from './printed';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {listingLines} from './listing-lines';

const placedLines = (selector: string, {x, foot, width, height}: Place): string[] => [
  `${selector} {`,
  `  --shape-x: ${printed.tenths(x)}px;`,
  `  --shape-foot: ${printed.tenths(foot)}px;`,
  `  --shape-width: ${printed.tenths(width)};`,
  `  --shape-height: ${printed.tenths(height)};`,
  '}'
];

const HtmlListing: FC = () => {
  const [first] = useBuckets().candles.bodies;
  return <AnnotatedListing heading="HTML · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain(['<svg viewBox="0 0 240 80">'])}/></PieceCode>
      <PieceNote when="Never changes.">The drawing’s own coordinates: 240 across and 80 down, from 0,0 in the top
        left. The volume under it is a second drawing, 240 by 24.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `  <g class="candle first ${sideOf[first.direction]}">`
      ])}/>
      </PieceCode>
      <PieceNote when="The side class changes when the candle changes direction.">A group. It draws nothing itself.
        Its side class colors the body and its wall: green when the bucket closed higher than it opened, orange when
        it closed lower. The wick wears drawn, as every line in these drawings does. first is a name for this candle,
        so the CSS can give it its numbers.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '    <rect class="shape side-wall"',
        '          y="-1" width="1" height="1"/>'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The unit rect: one unit wide and one tall. <code
        className="monospaced">y="-1"</code> puts its top one unit above zero, so its bottom left corner sits at 0,0.
        It carries no place and no size of its own. This one is the wall, drawn first, so it sits behind.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '    <line class="wick shape drawn"',
        '          y1="-1" y2="0"/>'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The wick: a line one unit tall, with its foot at 0,0.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '    <rect class="shape side-face"',
        '          y="-1" width="1" height="1"/>'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The face: the same rect again. It is drawn last, so it sits in front of the
        wall and the wick.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain(['  </g>', '  …', '</svg>'])}/></PieceCode>
      <PieceNote when="A new group arrives with each new bucket.">One group like this for each bucket.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const CssListing: FC = () => {
  const [first] = useBuckets().candles.bodies;
  const bodyFoot = first.bodyTop + first.bodyHeight;
  const changesWithTheBucket = 'These numbers change when a trade changes the bucket, and when a bucket is added.';
  return <AnnotatedListing heading="CSS · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.shape {',
        '  transform-box: fill-box;',
        '  transform-origin: 0 100%;'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The stretch grows from one corner. <code
        className="monospaced">fill-box</code> makes that the shape’s own corner, and <code
        className="monospaced">0 100%</code> is its bottom left.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  transform:',
        '    translate(var(--shape-x),',
        '              var(--shape-foot))',
        '    scale(var(--shape-width),',
        '          var(--shape-height));'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">Stretches the unit rect to the bar’s size, then moves its corner to the bar’s
        place. It reads four custom properties, values we name ourselves and set further down.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">When the properties change, the browser slides the bar to its new place and
        size over 300 milliseconds.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.side-face { fill: var(--side-face); }',
        '.side-wall { fill: var(--side-wall); }'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">The side class on the group sets two colors, and the face and the wall each
        take theirs.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS"
        lines={listingLines.plain(placedLines('.first .side-face',
          {x: first.x, foot: bodyFoot, width: first.width, height: first.bodyHeight}))}/>
      </PieceCode>
      <PieceNote when={changesWithTheBucket}>The first candle’s body. <code
        className="monospaced">--shape-x</code> and <code className="monospaced">--shape-foot</code> say where its
        bottom left corner goes: how far across, and how far down its foot stands. <code
        className="monospaced">--shape-width</code> and <code className="monospaced">--shape-height</code> say how
        many times wider and taller than one unit it is.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain(placedLines('.first .side-wall', {
        x: first.x + barDepth.across,
        foot: bodyFoot + barDepth.down,
        width: first.width,
        height: first.bodyHeight
      }))}/></PieceCode>
      <PieceNote when={changesWithTheBucket}>Its wall: the same size, 1 further across and 1.5 further down.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain(placedLines('.first .wick', {
        x: first.center,
        foot: first.wickBottom,
        width: 1,
        height: first.wickBottom - first.wickTop
      }))}/></PieceCode>
      <PieceNote when="These numbers change when the bucket’s high or low changes.">Its wick: 1 wide, with its foot at
        the bucket’s lowest price, and tall enough to reach the highest.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const TheDrawing: FC = () => {
  const {candles, bodies, volumes, highest, lowest} = useBuckets().candles;
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing · 240 across, 80 down,
      and the volume under it</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest: {highest}</p>
      <svg className="candlesticks" aria-hidden="true"
        viewBox={`0 0 ${handDrawnCandles.width} ${handDrawnCandles.height}`}>
        {bodies.map((body, at) => <g key={candles[at].openedAt}
          className={classNames('candle', sideOf[body.direction], body.direction)}>
          <Bar x={body.x} foot={body.bodyTop + body.bodyHeight} width={body.width} height={body.bodyHeight}>
            <line className="wick shape drawn" y1={-1} y2={0} style={shapes.placed({
              x: body.center,
              foot: body.wickBottom,
              width: 1,
              height: body.wickBottom - body.wickTop
            })}/>
          </Bar>
        </g>)}
      </svg>
      <svg className="volumes volume-side" aria-hidden="true"
        viewBox={`0 0 ${handDrawnCandles.width} ${handDrawnCandles.volumeHeight}`}>
        {volumes.map((volume, at) =>
          <Bar key={candles[at].openedAt} x={volume.x} foot={volume.top + volume.height} width={volume.width}
            height={volume.height}/>)}
      </svg>
      <p className="caption monospaced">lowest: {lowest}. Under the candles: how much changed hands in each
        bucket.</p>
    </section>
  </figure>;
};

const listed = (open: number, high: number, low: number, close: number): string => `${open} ${high} ${low} ${close}`;

export const DrawnCandles: FC = () => {
  const {buckets} = useBuckets().candles;
  return <section className="drawn-by-hand">
    <p className="paragraph">A candle is one mark that carries four numbers for a bucket of time: the price the bucket
      opened at, the price it closed at, and the highest and the lowest it reached. The body runs from open to close,
      green when the price rose and orange when it fell. The wick runs from high to low.</p>
    <p className="paragraph">Every bar on these charts is the same rect, one unit wide and one unit tall. CSS moves it
      to its place and stretches it to its size with a transform, and four custom properties carry the numbers.
      Because the size is a transform, the browser slides a bar to its new size when a bucket is added. A second
      rect, set a little down and to the right, gives the bar its depth.</p>
    <BucketButtons><p className="caption monospaced">open, high, low, close: {buckets
      .map(({open, high, low, close}) => listed(open, high, low, close)).join(' | ')}</p></BucketButtons>
    <TheDrawing/>
    <HtmlListing/>
    <CssListing/>
    <p className="caption ink"><strong className="bold">Script:</strong> a few lines work out every number above from
      the buckets, each time a bucket is added. The listing shows what they wrote for the buckets drawn now.</p>
    <WorkingCode paths={['src/pages/Demos/Charts/Candles/candle-shapes.ts', 'src/pages/Demos/Charts/Bar.tsx']}/>
    <Verdict>{`${buckets.length} buckets, ${buckets.length} candles. Add a bucket, and every candle slides to its new `
      + 'place and size.'}</Verdict>
    <p className="paragraph">All the heights come from one scale, the lowest price of any bucket at the bottom and the
      highest at the top. A body always gets at least one unit of height, so a bucket that closed where it opened
      still shows.</p>
    <p className="paragraph">The volume under the candles is the same unit rect again, in its own drawing 24 units
      tall, scaled by the heaviest bucket.</p>
  </section>;
};
