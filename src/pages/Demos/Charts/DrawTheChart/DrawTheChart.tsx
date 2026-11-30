import {FC, PropsWithChildren} from 'react';
import {has} from '@ryandur/sand';
import {classNames} from '@components';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {AnnotatedListing, InkedLines, Piece, PieceCode, PieceNote, WorkingCode} from '../../Recipe';
import {Exhibit, ExhibitFoot, Verdict} from '../../Exhibit';
import {chartsBook} from '../charts-book';
import {chartKinds, Need} from '../chart-kinds';
import {usePlaceInTheBook} from '../usePlaceInTheBook';
import {Drawing, handDrawn, PrintedPoint} from './hand-drawn';
import {sideOf} from '../sides';
import {useBuckets} from './useBuckets';
import {BucketButtons} from './BucketButtons';
import {listingLines} from './listing-lines';
import {DrawnCandles} from './DrawnCandles';
import {DrawnPressure} from './DrawnPressure';
import {OffersAChart} from '@pages/Demos/OffersAChart';
import {useControls} from '@pages/Demos/Controls';
import '../../Recipe/Recipe.css';
import '../../Tutorials.css';
import '../../LittleWindow.css';
import './DrawTheChart.css';

const lineName = 'A line through the closing prices';

const candlesName = 'A candle for each bucket';

const pressureName = 'Bought above the line, sold below it';

const pointsShownOnTheFirstLine = 4;

const pairs = (points: readonly PrintedPoint[]): string => points.map(({x, y}) => `${x},${y}`).join(' ');

const pointsLines = (points: readonly PrintedPoint[]): string[] => {
  const shownFirst = points.slice(0, pointsShownOnTheFirstLine);
  const rest = points.slice(pointsShownOnTheFirstLine);
  return [
    `    points="${pairs(shownFirst)}`,
    has(rest) ? `            ${pairs(rest)}"/>` : '    "/>'
  ];
};

const verdictWordsOf: Record<Drawing['side'], {against: string; color: string}> = {
  [sideOf.rising]: {against: 'at or above', color: 'green'},
  [sideOf.falling]: {against: 'below', color: 'orange'}
};

const resultOf = ({prices, newestPrice, side}: Drawing): string =>
  `${prices.length} closing prices, one line. The newest close is ${newestPrice}, ` +
  `${verdictWordsOf[side].against} the first, so the line is ${verdictWordsOf[side].color}.`;

const HtmlListing: FC = () => {
  const {first, points, side} = useBuckets().drawing;
  return <AnnotatedListing heading="HTML · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `<svg class="hand-drawn-line ${side}"`
      ])}/></PieceCode>
      <PieceNote when="Changes when the newest close crosses the first.">hand-drawn-line never changes. buy-side
        while the newest close is at or above the first, sell-side below it.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain(['     aria-hidden="true"'])}/></PieceCode>
      <PieceNote when="Never changes.">Hides the drawing from screen readers. The words around it say what it
        shows.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        `     viewBox="0 0 ${handDrawn.width} ${handDrawn.height}"`,
        '     preserveAspectRatio="none">'
      ])}/></PieceCode>
      <PieceNote when="Never changes."><code className="monospaced">viewBox</code> gives the drawing its own
        coordinates: it starts at 0,0 in the top left and is 240 across and 60 down. <code
        className="monospaced">{'preserveAspectRatio="none"'}</code> lets the browser stretch that drawing to fill
        its box without keeping its shape.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <line class="first-close"',
        `        x1="0" x2="${handDrawn.width}"`,
        `        y1="${first.y}" y2="${first.y}"/>`
      ])}/></PieceCode>
      <PieceNote when="Changes when the highest or the lowest close changes.">A straight line from one point to
        another. <code className="monospaced">x1</code> and <code className="monospaced">x2</code> take it from the
        left edge to the right. <code className="monospaced">y1</code> and <code className="monospaced">y2</code> are
        both the height of the first close, so it runs level. The script sets it from the first close.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <polyline class="trend" fill="none"',
        ...pointsLines(points)
      ])}/></PieceCode>
      <PieceNote when="Changes when a bucket is added or the drawing starts again.">A line through a list of points.
        Each pair is across, then down. <code className="monospaced">{'fill="none"'}</code> stops the browser from
        filling the shape the line encloses. The script sets the list from the closes.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="HTML" lines={listingLines.plain([
        '  <line class="newest-close"',
        '        stroke-linecap="round"',
        '        vector-effect="non-scaling-stroke"/>',
        '</svg>'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">A dot: a line with no length, drawn with a round cap. Its stroke keeps its
        width however the drawing stretches, so the dot stays round.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const CssListing: FC = () => {
  const {newest} = useBuckets().drawing;
  return <AnnotatedListing heading="CSS · what it means, and when we change it">
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.hand-drawn-line {',
        '  overflow: visible;',
        '}'
      ])}/>
      </PieceCode>
      <PieceNote when="Never changes.">Lets the dot and the line draw past the drawing’s edge, so a close at the top
        or bottom shows whole.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.trend {',
        '  stroke: currentColor;'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">Draws the line in the color of the text around it.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain(['  stroke-width: 2px;'])}/></PieceCode>
      <PieceNote when="Never changes.">Draws the line 2 pixels thick.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  stroke-linejoin: round;',
        '  stroke-linecap: round;'
      ])}/>
      </PieceCode>
      <PieceNote when="Never changes.">Rounds the line’s bends and its two ends.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  vector-effect: non-scaling-stroke;',
        '}'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">Keeps the line the same thickness however far the drawing is
        stretched.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.first-close {',
        '  stroke: rgb(55, 55, 55);'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">Draws the first close’s line in charcoal; its dash tells it from the price
        line.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '  stroke-width: 1px;',
        '  vector-effect: non-scaling-stroke;'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">Draws the first close’s line 1 pixel thick, and keeps it 1 pixel thick however
        far the drawing is stretched.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain(['  stroke-dasharray: 4 3;', '}'])}/></PieceCode>
      <PieceNote when="Never changes.">Draws the line as dashes: 4 pixels of line, then 3 pixels of gap.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.newest-close {',
        '  stroke: currentColor;',
        '  stroke-width: 8px;'
      ])}/></PieceCode>
      <PieceNote when="Never changes.">A stroke 8 pixels thick. The round cap makes it a dot 8 pixels wide.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        `  translate: ${newest.x}px ${newest.y}px;`,
        '  transition: translate 300ms ease-out;',
        '}'
      ])}/></PieceCode>
      <PieceNote when="The translate changes when a bucket is added or the drawing starts again."><code
        className="monospaced">translate</code> moves the dot from 0,0 to the newest point: across, then down. When
        it changes, the browser moves the dot there over 300 milliseconds. The script sets the place from the newest
        close.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain(['.buy-side {', '  color: rgb(81, 99, 86);', '}'])}/>
      </PieceCode>
      <PieceNote when="Never changes.">Green, for a newest close at or above the first.</PieceNote>
    </Piece>
    <Piece>
      <PieceCode><InkedLines label="CSS" lines={listingLines.plain([
        '.sell-side {',
        '  color: rgb(186, 45, 11);',
        '}'
      ])}/>
      </PieceCode>
      <PieceNote when="Never changes.">Orange, for a newest close below the first.</PieceNote>
    </Piece>
  </AnnotatedListing>;
};

const TheDrawing: FC = () => {
  const {first, newest, points, highest, lowest, side} = useBuckets().drawing;
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">The drawing · 240 across, 60
      down</figcaption>
    <section className="little-view">
      <p className="caption monospaced">highest close: {highest}</p>
      <svg className={classNames('hand-drawn-line', 'side-ink', side)}
        viewBox={`0 0 ${handDrawn.width} ${handDrawn.height}`} preserveAspectRatio="none" aria-hidden="true">
        <line className="drawn drawn-line dashed-drawn" x1={0} x2={handDrawn.width} y1={first.y} y2={first.y}/>
        <polyline className="trend current-stroke" fill="none" points={pairs(points)}/>
        <line className="newest-close current-stroke" strokeLinecap="round" vectorEffect="non-scaling-stroke"
          style={{translate: `${newest.x}px ${newest.y}px`}}/>
      </svg>
      <p className="caption monospaced">lowest close: {lowest}. The dashed line is the first close, and the dot is
        the newest.</p>
    </section>
  </figure>;
};

const DrawnByHand: FC = () => {
  const {drawing} = useBuckets();
  return <section className="drawn-by-hand">
    <p className="paragraph">An svg element is a drawing with its own coordinates. Its <code
      className="monospaced">viewBox</code> says how big the drawing is, here 240 across and 60 down, and the browser
      stretches it to fit the space we give it. Inside it, a polyline is a line drawn through a list of points.</p>
    <p className="paragraph">A dashed line marks the first close, so we can see at a glance whether the price has
      risen or fallen since. A dot marks the newest close, and it slides to its new place when a bucket is
      added.</p>
    <BucketButtons><p className="caption monospaced">closing prices: {drawing.prices.join(', ')}</p></BucketButtons>
    <TheDrawing/>
    <HtmlListing/>
    <CssListing/>
    <p className="caption ink"><strong className="bold">Script:</strong> a few lines work out every number above from
      the closes, each time a bucket is added. The listing shows what they wrote for the buckets drawn now.</p>
    <WorkingCode paths={[
      'src/pages/Demos/Charts/DrawTheChart/hand-drawn.ts',
      'src/pages/Demos/Charts/DrawTheChart/printed.ts',
      'src/pages/Demos/Charts/sparkline.ts'
    ]}/>
    <Verdict>{resultOf(drawing)}</Verdict>
    <p className="paragraph">A close becomes a point by proportion. Its time sets how far across the point is, with
      room left at the right for two more buckets. Its size between the lowest close and the highest sets how far
      down, counted from the top, because SVG counts down.</p>
    <p className="paragraph">Nothing on the page is measured. The points are worked out in the drawing’s own 240 by
      60, and the browser stretches the drawing to the width it has.</p>
  </section>;
};

const BuildingThePriceLine: FC = () => <>
  <PartOpening>
    <p className="paragraph">{chartsBook.told[chartsBook.drawTheChart].says}</p>
  </PartOpening>
  <section className="part-demo tutorials">
    <Exhibit name={lineName}>
      <DrawnByHand/>
      <ExhibitFoot><strong className="bold">{`${lineName}.`}</strong> Each point is one bucket of trades, at its
        close.</ExhibitFoot>
    </Exhibit>
  </section>
</>;

const BuildingAChart: FC<PropsWithChildren<{need: Need; exhibitName: string}>> = ({need, exhibitName, children}) => <>
  <PartOpening>
    <p className="paragraph">{`${need.can}, so that ${need.soThat}.`}</p>
  </PartOpening>
  <section className="part-demo tutorials">
    <Exhibit name={exhibitName}>
      {children}
      <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> The same buckets of trades, drawn as the
        chart this tutorial builds.</ExhibitFoot>
    </Exhibit>
  </section>
</>;

export const DrawTheChart: FC = () => {
  const {place, previous, next} = usePlaceInTheBook()(chartsBook.drawTheChart);
  const {builds} = useControls();
  const part = {
    heading: chartsBook.names[chartsBook.drawTheChart],
    headingId: `${chartsBook.drawTheChart}-heading`,
    place,
    previous,
    next
  };
  return <ThePart value={part}><OffersAChart.Provider value={true}><PartSection>
    <header className="tab-introduction">
      <p className="paragraph">A chart is a drawing made from numbers. The browser has an element for
        drawings, <code className="monospaced">{'<svg>'}</code>, and the arithmetic that turns a number into a place
        on the page is short. This tab draws five charts that way, with no charting library.</p>
      <p className="paragraph">A charting library is a good start when a design asks for a lot: many kinds of chart,
        zooming, tooltips, export. It also brings its own weight to the page, its own look, its own code that we take
        on trust, and its own updates to keep up with. When the design asks for a line, some bars and a circle, the
        browser already has what we need.</p>
      <p className="paragraph">The chart below draws a short list of trades we made up, grouped into buckets of time.
        A bucket’s close, or closing price, is the price of its last trade. In the later parts the numbers become
        live: every trade of bitcoin for US dollars on Coinbase, sent to the page through a web socket, a connection
        that stays open so the exchange can send each trade the moment it is made.</p>
    </header>
    <PartItself>
      {chartKinds.matchBuilt(builds, {
        price: () => <BuildingThePriceLine/>,
        candles: () => <BuildingAChart need={chartKinds.candlesNeed} exhibitName={candlesName}>
          <DrawnCandles/>
        </BuildingAChart>,
        pressure: () => <BuildingAChart need={chartKinds.pressureNeed} exhibitName={pressureName}>
          <DrawnPressure/>
        </BuildingAChart>
      }).orNull()}
      <PartFoot/>
    </PartItself>
  </PartSection></OffersAChart.Provider></ThePart>;
};
