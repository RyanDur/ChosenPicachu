import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import frameHeaderSharesSource from '../../frame/vanilla/tableBehavior/headerShares.ts?sample';

export const DressedColumnsPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(frameHeaderSharesSource, 'const labelHandle = '), lines.blank,
    ...carve.unit(frameHeaderSharesSource, 'const dressColumn = '), lines.blank,
    ...carve.unit(frameHeaderSharesSource, 'const undressColumn = '), lines.blank,
    ...carve.unit(frameHeaderSharesSource, 'const dress = ')
  ]}/></code></pre>
  <PieceNote when="Runs when the shares change, when a resize begins or ends, and when columns change places.">How
    a share reaches the page. After the store changes, <code className="monospaced">dress</code> goes through the
    columns. <code className="monospaced">dressColumn</code> gives each header the class <code
    className="monospaced">shared</code>, writes its share as <code className="monospaced">--share</code>, and
    rewrites the handle’s name. <code className="monospaced">--share</code> is a custom property, like the ones that
    slide a column in part {tableTutorials.ordinalOf('column')}. The script sets no width. While the store has no
    shares, <code
    className="monospaced">undressColumn</code> takes all of that off, and the style sheet’s own widths
    stand.</PieceNote>
</li>;
