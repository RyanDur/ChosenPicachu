import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import snapshotHookSource from '../../builds/StillTable/StillTableBuild/useMarketSnapshot.ts?sample';

export const MarketSnapshotPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(snapshotHookSource, 'export const useMarketSnapshot')}/>
  </code></pre>
  <PieceNote when="Asks once, when the page loads, and sets the rows when the answer arrives.">The rows start as
    the lookbacks with a dash for each
    number. When the totals arrive, the rows are set, and React draws the table again.</PieceNote>
</li>;
