import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, lines, Piece, PieceCode, pieceNoteLook} from '../../Recipe';
import historySource from '../../Market/coinbase-history.ts?sample';
import aloneSource from '../../Market/historyWithTypeScriptAlone.ts?sample';

export const TypeScriptAlonePastListing: FC = () => <AnnotatedListing heading="Script · the steps, in order">
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.between(aloneSource, 'export type Fetched<T>', 'const failed = ')}/>
    </PieceCode>
    <p className={pieceNoteLook}>The two tracks.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'const bind = ')}/></PieceCode>
    <p className={pieceNoteLook}>The switch between the tracks.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(historySource, 'const periodQuery')}/></PieceCode>
    <p className={pieceNoteLook}>Ask.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'const periodCandles')}/></PieceCode>
    <p className={pieceNoteLook}>The chain.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'const requested = ')}/></PieceCode>
    <p className={pieceNoteLook}>Check 1: did the request reach the exchange?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'const answered = ')}/></PieceCode>
    <p className={pieceNoteLook}>Check 2: did the exchange say yes?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'const body = ')}/></PieceCode>
    <p className={pieceNoteLook}>Check 3: is the body JSON?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.unit(aloneSource, 'const rows = '),
      lines.blank,
      ...carve.unit(historySource, 'const CandleFields'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowDecoder'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowsDecoder')
    ]}/></PieceCode>
    <p className={pieceNoteLook}>Check 4: is it rows of six numbers?</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.unit(historySource, 'const toCandle = '),
      lines.blank,
      ...carve.unit(historySource, 'const toCandles = ')
    ]}/></PieceCode>
    <p className={pieceNoteLook}>Name the numbers.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.unit(aloneSource, 'const stopper = '),
      ...carve.unit(aloneSource, 'void periodCandles(base, product')
    ]}/></PieceCode>
    <p className={pieceNoteLook}>Use it, or fail.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'return () => stopper.abort();')}/></PieceCode>
    <p className={pieceNoteLook}>Stop.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.between(aloneSource, 'const first = ', 'first.openedAt;')}/>
    </PieceCode>
    <p className={pieceNoteLook}>The cut: the moment the live candles begin.</p>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.unit(aloneSource, 'return periods.lastOf')}/></PieceCode>
    <p className={pieceNoteLook}>The join.</p>
  </Piece>
</AnnotatedListing>;
