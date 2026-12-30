import {FC, Fragment, ReactElement, useId} from 'react';
import {classes, PropsWithClassName} from '@components';
import {edgeBox} from './edgeBox';
import {plateFrame} from './plateFrame';
import {matchMotion, Ripple, Turn, TurnHead} from './motions';
import {Spot, drawnPage} from './drawnPage';
import './Plate.css';

const sparkRadius = 1.2;
const sparkWordsOffset = sparkRadius * 4.4;
const turnHeadWidth = sparkRadius * 1.3;
const lineUnder = drawnPage.letterSize * 1.3;
const eventNameSize = drawnPage.letterSize * 1.3;

const readsRightward = ({u}: Spot): boolean => u < drawnPage.plate.across / 2;

export const BehaviorPlate: FC<PropsWithClassName> = ({className}) => {
  const turnHead = useId();
  return <svg className={classes.of('page-plate', className)} {...plateFrame}>
    <rect className="paper-filled drawn-line drawn" {...edgeBox}/>
    <TurnHead id={turnHead} markerWidth={turnHeadWidth}/>
    {drawnPage.events.map(({word, call, spark, motion}) => {
      const rightward = readsRightward(spark);
      const wordsAcross = rightward ? spark.u + sparkWordsOffset : spark.u - sparkWordsOffset;
      const anchor = rightward ? 'start' : 'end';
      const nameLine = spark.v + sparkRadius;
      return <Fragment key={word}>
        {matchMotion(motion, {
          turning: (): ReactElement => <Turn cx={spark.u} cy={spark.v} rx={sparkRadius} ry={sparkRadius}
            markerEnd={`url(#${turnHead})`}/>,
          rippling: (): ReactElement => <Ripple cx={spark.u} cy={spark.v} rx={sparkRadius} ry={sparkRadius}/>
        }).orNull()}
        <circle className="markup-attribute-filled" cx={spark.u} cy={spark.v} r={sparkRadius}/>
        <text className="monospaced markup-attribute-filled" lengthAdjust="spacingAndGlyphs"
          x={wordsAcross} y={nameLine} fontSize={eventNameSize}
          textLength={drawnPage.widthOf(word, eventNameSize)} textAnchor={anchor}>{word}</text>
        <text className="monospaced ink-filled" lengthAdjust="spacingAndGlyphs"
          x={wordsAcross} y={nameLine + lineUnder} fontSize={drawnPage.letterSize}
          textLength={drawnPage.widthOf(call, drawnPage.letterSize)} textAnchor={anchor}>{call}</text>
      </Fragment>;
    })}
  </svg>;
};
