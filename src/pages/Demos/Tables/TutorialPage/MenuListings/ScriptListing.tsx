import {FC} from 'react';
import {AnnotatedListing, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {useControls} from '@pages/Demos/readerSettings/useControls';
import {worldBuild} from '../../builds';
import {FramedOrderingPiece} from './FramedOrderingPiece';
import {KeptSortPiece} from './KeptSortPiece';
import {OrderingPieces} from './OrderingPieces';
import {ReportPiece} from './ReportPiece';
import {SortMenuPiece} from './SortMenuPiece';
import {SortedColumnPiece} from './SortedColumnPiece';
import {WiredMenusPiece} from './WiredMenusPiece';

export const ScriptListing: FC = () => {
  const {world} = useControls();
  return <AnnotatedListing heading={listingHeadings.script}>
    <OrderingPieces/>
    {worldBuild.of(world, {
      react: () => <>
        <SortMenuPiece/>
        <KeptSortPiece/>
      </>,
      vanilla: () => <>
        <WiredMenusPiece/>
        <SortedColumnPiece/>
        <FramedOrderingPiece/>
      </>
    })}
    <ReportPiece/>
  </AnnotatedListing>;
};
