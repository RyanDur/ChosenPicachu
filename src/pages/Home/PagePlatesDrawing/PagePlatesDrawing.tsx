import {FC, Fragment, ReactElement, useId} from 'react';
import {EventWord, Region, SheetRegion, Spot, drawnPage} from '../plates';
import {matchMotion, Ripple, Turn, TurnHead} from '../plates/motions';
import {MarkupLines} from '../plates/MarkupLines';
import './PagePlatesDrawing.css';

type Point = {readonly x: number; readonly y: number};

const unitsPerStep = 2.4;
const tilt = 0.42;
const cosine30 = 0.866;
const lift = 82;
const slabDepth = 6;
const projectionStart: Point = {x: 150, y: 170};

const elevations = {structure: 0, presentation: lift, behavior: lift * 2};

const projected = ({u, v}: Spot, elevation: number): Point =>
  ({
    x: (projectionStart.x + (u - v) * cosine30) * unitsPerStep,
    y: (projectionStart.y + (u + v) * tilt - elevation) * unitsPerStep
  });

const plateMatrixAt = (elevation: number): string => {
  const origin = projected({u: 0, v: 0}, elevation);
  const alongU = projected({u: 1, v: 0}, elevation);
  const alongV = projected({u: 0, v: 1}, elevation);
  return [
    alongU.x - origin.x, alongU.y - origin.y,
    alongV.x - origin.x, alongV.y - origin.y,
    origin.x, origin.y
  ].join(' ');
};

const pointsOf = (corners: readonly Point[]): string => corners.map(({x, y}) => `${x},${y}`).join(' ');

const regionPoints = ({u, v, across, down}: Region, elevation: number): string => pointsOf(
  [{u, v}, {u: u + across, v}, {u: u + across, v: v + down}, {u, v: v + down}]
    .map(corner => projected(corner, elevation)));

const face = (from: Spot, to: Spot): string => pointsOf([
  projected(from, elevations.structure), projected(to, elevations.structure),
  projected(to, elevations.structure - slabDepth), projected(from, elevations.structure - slabDepth)]);

const sparkRadius = 1.6 * unitsPerStep;
const ellipseRatio = 0.5;
const turnHeadWidth = 5;

const ellipsisInside = (tag: string): Spot => {
  const row = drawnPage.markupLines.findIndex(written => written.trimStart().startsWith(`<${tag}`));
  const column = drawnPage.markupLines[row].indexOf('…');
  if (column < 0) throw new Error(`The slab's <${tag}> line has no ellipsis for its wire to land on`);
  return drawnPage.letterAt(row, column);
};

const landings: Record<EventWord, Spot> = {toggle: ellipsisInside('nav'), click: ellipsisInside('table')};

const regionNamedAt: Record<SheetRegion, Spot> = {
  '.rail': {u: 11.6, v: 44.8},
  '.app-header': {u: 56.1, v: 27.6},
  '.app-main': {u: 36.5, v: 65.3},
  '.table': {u: 82, v: 55}
};

const nameStartOf = ({x}: Point): number => x + sparkRadius * 3.4;

const nameLineOf = ({y}: Point): number => y + sparkRadius * 0.6;

const languages = [
  {word: 'behavior', elevation: elevations.behavior},
  {word: 'presentation', elevation: elevations.presentation},
  {word: 'structure', elevation: elevations.structure}
];

export const PagePlatesDrawing: FC = () => {
  const turnHead = useId();
  return <figure className="page-plates-drawing">
    <svg className="drawing center" viewBox={`${35 * unitsPerStep} 0 ${215 * unitsPerStep} ${258 * unitsPerStep}`}
      width={215 * unitsPerStep}
      height={258 * unitsPerStep} aria-hidden="true">
      <TurnHead id={turnHead} markerWidth={turnHeadWidth}/>
      <polygon className="slab-line drawn paper-filled"
        points={face({u: 0, v: drawnPage.plate.down}, {u: drawnPage.plate.across, v: drawnPage.plate.down})}/>
      <polygon className="slab-line drawn paper-filled"
        points={face({u: drawnPage.plate.across, v: 0}, {u: drawnPage.plate.across, v: drawnPage.plate.down})}/>
      <polygon className="slab-line drawn paper-filled" points={regionPoints(drawnPage.plate, elevations.structure)}/>
      <g transform={`matrix(${plateMatrixAt(elevations.structure)})`}>
        <MarkupLines/>
      </g>
      <polygon className="drawn-line drawn paper-filled" points={regionPoints(drawnPage.plate, elevations.presentation)}/>
      {drawnPage.regions.map(({name, tint, footprint}) =>
        <polygon key={name} className={`drawn-line drawn ${tint}`} points={regionPoints(footprint, elevations.presentation)}/>)}
      {drawnPage.regions.map(({name}) =>
        <text key={name} className="drawn-caption monospaced ink-filled paper-haloed thin-haloed"
          {...projected(regionNamedAt[name], elevations.presentation)}>{name}</text>)}
      <polygon className="drawn-line drawn paper-filled" points={regionPoints(drawnPage.plate, elevations.behavior)}/>
      {drawnPage.events.map(({word, spark, motion}) => {
        const center = projected(spark, elevations.behavior);
        return <Fragment key={word}>
          {matchMotion(motion, {
            turning: (): ReactElement => <Turn cx={center.x} cy={center.y} rx={sparkRadius}
              ry={sparkRadius * ellipseRatio} markerEnd={`url(#${turnHead})`}/>,
            rippling: (): ReactElement => <Ripple cx={center.x} cy={center.y} rx={sparkRadius}
              ry={sparkRadius * ellipseRatio}/>
          }).orNull()}
          <circle className="markup-attribute-filled" cx={center.x} cy={center.y} r={sparkRadius}/>
          <text className="drawn-caption monospaced markup-attribute-filled paper-haloed"
            x={nameStartOf(center)} y={nameLineOf(center)}>{word}</text>
        </Fragment>;
      })}
      {drawnPage.events.map(({word, spark}) => {
        const above = projected(spark, elevations.behavior);
        const sheetPoint = projected(spark, elevations.presentation);
        const slabPoint = projected(landings[word], elevations.structure);
        return <Fragment key={word}>
          <polyline className="drawn-line drawn hollow dashed-drawn"
            points={pointsOf([{x: above.x, y: above.y + sparkRadius}, sheetPoint, slabPoint])}/>
          <circle className="drawn-filled" cx={sheetPoint.x} cy={sheetPoint.y} r={0.9 * unitsPerStep}/>
        </Fragment>;
      })}
      {drawnPage.events.map(({word, call, spark}) => {
        const center = projected(spark, elevations.behavior);
        return <text key={word} className="drawn-small-caption monospaced ink-filled paper-haloed"
          x={nameStartOf(center)} y={nameLineOf(center)} dy="1.5em">{call}</text>;
      })}
      {languages.map(({word, elevation}) => {
        const {x, y} = projected({u: 0, v: drawnPage.plate.down / 2}, elevation);
        return <text key={word} className="drawn-caption uppercase ink-filled paper-haloed" x={x - 6 * unitsPerStep}
          y={y + 2 * unitsPerStep} textAnchor="end">{word}</text>;
      })}
    </svg>
    <figcaption className="caption"><strong className="bold">A page, pulled apart.</strong> The markup is the slab. The
      style sheet makes the regions. The script touches two points, and each wire finds the element its event fires on.
      Lift the style sheet or the script off and the page still stands: that is separate. Set them back and every mark
      lands on its element: that is together.
    </figcaption>
  </figure>;
};
