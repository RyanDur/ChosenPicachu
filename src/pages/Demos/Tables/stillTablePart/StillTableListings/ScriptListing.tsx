import {FC} from 'react';
import {AnnotatedListing, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {FetchPieces} from './FetchPieces';
import {FrameMessagesPiece} from './FrameMessagesPiece';
import {FramedFillPieces} from './FramedFillPieces';
import {MarketFillPieces} from './MarketFillPieces';
import {MarketSnapshotPiece} from './MarketSnapshotPiece';
import {PressedCellsPiece} from './PressedCellsPiece';
import {PressedNumberPieces} from './PressedNumberPieces';

export const ScriptListing: FC = () => {
  const {world} = useControls();
  return <AnnotatedListing heading={listingHeadings.script}>
    <FetchPieces/>
    {worldBuild.of(world, {
      react: () => <MarketSnapshotPiece/>,
      vanilla: () => <>
        <MarketFillPieces/>
        <FramedFillPieces/>
        <PressedCellsPiece/>
      </>
    })}
    <PressedNumberPieces/>
    {worldBuild.of(world, {react: () => null, vanilla: () => <FrameMessagesPiece/>})}
  </AnnotatedListing>;
};
