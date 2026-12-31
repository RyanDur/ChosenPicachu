import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {World} from '@pages/Demos/readerSettings';
import {DemoLink} from '@pages/Demos/DemoLink';
import {maybeDefinitionAddress} from '@pages/Demos/Charts/partPages';
import surveySource from '@components/DragSortableTable/model/survey.ts?sample';

const seatRead: Record<World, ReactNode> = {
  react: <><code className="monospaced">maybe</code> wraps that seat in a <DemoLink
    to={maybeDefinitionAddress}>Maybe</DemoLink>, a value that holds one thing or nothing, and <code
    className="monospaced">orElse</code> answers 0 when it holds nothing.</>,
  vanilla: <><code className="monospaced">maybe</code> wraps that seat, as it wrapped each part in the survey, and <code
    className="monospaced">orElse</code> answers 0 when there is no such seat.</>
};

export const CrossingPiece: FC = () => {
  const {world} = useControls();
  return <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(surveySource, 'const deadZone = ('), lines.blank,
      ...carve.between(surveySource, 'const held = deadZone(', ': nothing();')
    ]}/></code></pre>
    <PieceNote when="Runs on every move of the pointer during a drag.">When a neighbor gives way. The
      lines from <code className="monospaced">held</code> on are the end of <code
      className="monospaced">struckPast</code>, which answers with the column the pointer has gone far enough into, or
      with nothing. <code className="monospaced">struck</code> is the column the pointer is over, and <code
      className="monospaced">home</code> is where the carried column
      sits. {seatRead[world]} The pointer has to go a quarter of the way
      into the struck column before the two change places, or half the difference in their widths when that is more,
      which is the case when a narrow column passes a much wider one. Without that margin, a narrow column that passed
      a wide one at first touch would leave the wide one under the resting pointer, ready to change places straight
      back.</PieceNote>
  </li>;
};
