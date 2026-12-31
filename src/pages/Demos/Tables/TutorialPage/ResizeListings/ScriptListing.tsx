import {FC} from 'react';
import {AnnotatedListing, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {DressedColumnsPiece} from './DressedColumnsPiece';
import {FloorsPiece} from './FloorsPiece';
import {FramedSharesPiece} from './FramedSharesPiece';
import {HandlePieces} from './HandlePieces';
import {HeaderSharePiece} from './HeaderSharePiece';
import {KeptSharesPiece} from './KeptSharesPiece';
import {ReducerPiece} from './ReducerPiece';
import {ResizeHandlePiece} from './ResizeHandlePiece';
import {SharesPieces} from './SharesPieces';
import {SizesPieces} from './SizesPieces';
import {TradePiece} from './TradePiece';
import {WiredHandlePiece} from './WiredHandlePiece';

export const ScriptListing: FC = () => {
  const {world} = useControls();
  return <AnnotatedListing heading={listingHeadings.script}>
    <SizesPieces/>
    <SharesPieces/>
    <ReducerPiece/>
    <FloorsPiece/>
    <TradePiece/>
    <HandlePieces/>
    {worldBuild.of(world, {
      react: () => <>
        <ResizeHandlePiece/>
        <HeaderSharePiece/>
        <KeptSharesPiece/>
      </>,
      vanilla: () => <>
        <WiredHandlePiece/>
        <DressedColumnsPiece/>
        <FramedSharesPiece/>
      </>
    })}
  </AnnotatedListing>;
};
