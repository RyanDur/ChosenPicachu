import {FC} from 'react';
import {AnnotatedListing, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {ArrangementPieces} from './ArrangementPieces';
import {CrossingPiece} from './CrossingPiece';
import {FramedRowOrderPiece} from './FramedRowOrderPiece';
import {HeightsPiece} from './HeightsPiece';
import {KeptRowsPiece} from './KeptRowsPiece';
import {LiftPiece} from './LiftPiece';
import {ReportPiece} from './ReportPiece';
import {ReseatedRowsPiece} from './ReseatedRowsPiece';
import {RowCarryPiece} from './RowCarryPiece';
import {RowGripPiece} from './RowGripPiece';
import {RowHeaderPiece} from './RowHeaderPiece';
import {WiredGripPiece} from './WiredGripPiece';

export const ScriptListing: FC = () => {
  const {world} = useControls();
  return <AnnotatedListing heading={listingHeadings.script}>
    <ArrangementPieces/>
    <LiftPiece/>
    <HeightsPiece/>
    <CrossingPiece/>
    {worldBuild.of(world, {
      react: () => <>
        <RowGripPiece/>
        <RowHeaderPiece/>
        <KeptRowsPiece/>
      </>,
      vanilla: () => <>
        <WiredGripPiece/>
        <RowCarryPiece/>
        <ReseatedRowsPiece/>
        <FramedRowOrderPiece/>
      </>
    })}
    <ReportPiece/>
  </AnnotatedListing>;
};
