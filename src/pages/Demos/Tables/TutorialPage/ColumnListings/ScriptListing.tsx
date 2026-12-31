import {FC} from 'react';
import {AnnotatedListing, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {ArrangementPieces} from './ArrangementPieces';
import {CellOrderPiece} from './CellOrderPiece';
import {ColumnCarryPieces} from './ColumnCarryPieces';
import {CrossingPiece} from './CrossingPiece';
import {DraggableColumnPiece} from './DraggableColumnPiece';
import {FramedColumnsPiece} from './FramedColumnsPiece';
import {KeptColumnsPieces} from './KeptColumnsPieces';
import {LiftPiece} from './LiftPiece';
import {ReconciledColumnsPieces} from './ReconciledColumnsPieces';
import {ReportPiece} from './ReportPiece';
import {SurveyPiece} from './SurveyPiece';
import {WiredHeaderPiece} from './WiredHeaderPiece';

export const ScriptListing: FC = () => {
  const {world} = useControls();
  return <AnnotatedListing heading={listingHeadings.script}>
    <ArrangementPieces/>
    <LiftPiece/>
    <SurveyPiece/>
    <CrossingPiece/>
    {worldBuild.of(world, {
      react: () => <>
        <DraggableColumnPiece/>
        <KeptColumnsPieces/>
        <CellOrderPiece/>
      </>,
      vanilla: () => <>
        <WiredHeaderPiece/>
        <ColumnCarryPieces/>
        <ReconciledColumnsPieces/>
        <FramedColumnsPiece/>
      </>
    })}
    <ReportPiece/>
  </AnnotatedListing>;
};
