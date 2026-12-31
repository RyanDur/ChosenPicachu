import {FC, ReactNode} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {World} from '@pages/Demos/readerSettings';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';

const reportRead: Record<World, ReactNode> = {
  react: <><DemoLink to={chartsBook.address(chartsBook.workspacePart)}><code
    className="monospaced">unions.caseOf</code></DemoLink> reads the report’s <code
    className="monospaced">type</code> and runs the case named for it.</>,
  vanilla: <><code className="monospaced">unions.caseOf</code> reads the report’s <code
    className="monospaced">type</code>, as it read the drag’s.</>
};

export const ReportPiece: FC = () => {
  const {world} = useControls();
  return <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(reportSource, 'const move = (',
      'moved to column ${landedAt')}/></code></pre>
    <PieceNote when="Runs when a move ends in a new place.">The move report. {reportRead[world]} When a column lands
      somewhere new, the sentence in <code className="monospaced">column</code> goes into the output element after the
      table, and a screen reader announces it.</PieceNote>
  </li>;
};
