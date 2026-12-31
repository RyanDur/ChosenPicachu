import {FC} from 'react';
import {AnnotatedListing, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {LiveFillPiece} from './LiveFillPiece';
import {LiveSnapshotPiece} from './LiveSnapshotPiece';
import {LookbackPieces} from './LookbackPieces';
import {NumberCellPiece} from './NumberCellPiece';
import {StorePieces} from './StorePieces';
import {TradingPiece} from './TradingPiece';

export const ScriptListing: FC = () => {
  const {world} = useControls();
  return <AnnotatedListing heading={listingHeadings.script}>
    <StorePieces/>
    <LookbackPieces/>
    {worldBuild.of(world, {
      react: () => <>
        <TradingPiece/>
        <LiveSnapshotPiece/>
      </>,
      vanilla: () => <>
        <NumberCellPiece/>
        <LiveFillPiece/>
      </>
    })}
  </AnnotatedListing>;
};
