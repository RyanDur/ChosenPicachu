import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, lines, Piece, PieceCode, pieceNoteLook} from '../../Recipe';
import tracksSource from '../../Market/tracks.ts?sample';
import coinbaseWithTypeScriptAloneSource from '../../Market/coinbaseWithTypeScriptAlone.ts?sample';
import streamSource from '../../Market/streamWithTypeScriptAlone.ts?sample';

export const TypeScriptAloneListing: FC = () => <AnnotatedListing heading="Script · the steps, in order">
  <Piece>
    <PieceCode><InkedLines label="TS"
      lines={carve.between(tracksSource, 'export type Track<T>', 'const failed: Track<never>')}/></PieceCode>
    <p className={pieceNoteLook}>The two tracks.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(tracksSource, 'const bind')}/></PieceCode>
    <p className={pieceNoteLook}>The switch between the tracks.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, 'type SocketState'), lines.blank,
      ...carve.unit(streamSource, 'const socketAt'), lines.blank,
      ...carve.between(streamSource, 'const connection = store', 'const connection = store')
    ]}/></PieceCode>
    <p className={pieceNoteLook}>Open.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(streamSource, "socket.addEventListener('open'")}/></PieceCode>
    <p className={pieceNoteLook}>Subscribe.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, "socket.addEventListener('message'"), lines.blank,
      ...carve.unit(coinbaseWithTypeScriptAloneSource, 'const decodeTrade')
    ]}/></PieceCode>
    <p className={pieceNoteLook}>Receive.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const parsed')}/></PieceCode>
    <p className={pieceNoteLook}>Check 1: is it JSON?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const matched')}/></PieceCode>
    <p className={pieceNoteLook}>Check 2: is it a match?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(coinbaseWithTypeScriptAloneSource, 'const toTrade')}/></PieceCode>
    <p className={pieceNoteLook}>Check 3: are its numbers real?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.unit(streamSource, "if (socket.kind === 'failed')"), lines.blank,
      ...carve.unit(streamSource, "socket.addEventListener('close'")
    ]}/></PieceCode>
    <p className={pieceNoteLook}>Fail.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.between(streamSource, 'return () => {', '};')}/></PieceCode>
    <p className={pieceNoteLook}>Stop.</p>
  </Piece>
</AnnotatedListing>;
