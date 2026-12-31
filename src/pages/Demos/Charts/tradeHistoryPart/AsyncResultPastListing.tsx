import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import {maybeDefinitionAddress} from '../partPages';
import {pieceTimings} from '../pieceTimings';
import historySource from '@components/market/coinbaseHistory.ts?sample';
import exchangeSource from '@components/market/exchange.ts?sample';
import candlesSource from '@components/market/candles/candles.ts?sample';
import httpSource from '@transport/http.ts?sample';
import decodedSource from '@transport/decoded.ts?sample';

const periodFetchCode = 'const fetching = coinbaseHistory.periodCandles';
const fetchStopLines = carve.between(exchangeSource, periodFetchCode, 'return () => fetching.cancel();').slice(-1);

export const AsyncResultPastListing: FC = () => <AnnotatedListing heading={listingHeadings.script}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(historySource, 'const periodQuery'), lines.blank,
      ...carve.between(exchangeSource, periodFetchCode, periodFetchCode)
    ]}/></code></pre>
    <PieceNote when="Runs when the page’s script starts, and again each time the reader chooses a period.">Ask.
      Builds the question. <code className="monospaced">granularity</code> is the size of one candle in seconds. <code
      className="monospaced">start</code> and <code className="monospaced">end</code> are the stretch of time the chart
      covers, ending now. <code className="monospaced">now()</code> gives the time on the reader’s clock, in
      milliseconds. The last line sends the question down the chain, and keeps the answer to come in <code
      className="monospaced">fetching</code>.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(historySource, 'const periodCandles')}/></code></pre>
    <PieceNote when="Runs when the page’s script starts, and again each time the reader chooses a period.">The chain.
      A <code
      className="monospaced">Result.Async</code> is a value that arrives later and holds one of two things: what we
      asked for, or the reason we did not get it. <code className="monospaced">mBind</code> runs the next check only on
      a success, and <code className="monospaced">map</code> changes the value a success holds. A failure passes both
      by, and keeps its reason.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(httpSource, 'const request = ')}/></code></pre>
    <PieceNote when="Runs when the page’s script starts, and again each time the reader chooses a period.">Check 1: did
      the request reach the exchange? <code
      className="monospaced">requesting</code> sends it. The last argument is the reason to carry if it never
      arrives.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(httpSource, 'type RequestHeaders =')}/></code></pre>
    <PieceNote when={pieceTimings.never}>The type. Headers are text sent along with a request, each a name with its
      value.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(httpSource, 'get: <T>', '.orElse(fail(response))),'),
      lines.blank,
      ...carve.unit(httpSource, 'const fail = ')
    ]}/></code></pre>
    <PieceNote when="Runs when the answer arrives.">Check 2: did the exchange say yes? <code
      className="monospaced">isOk</code> asks whether the status is 200. If it is, we go on to read the body. If it is
      not, <code className="monospaced">fail</code> looks up the reason for that status: a bad request,
      unauthorized, forbidden, not found, too many requests, a server error, or unknown for any other status. <code
      className="monospaced">headers</code> are sent along with the request, and a <code
      className="monospaced">signal</code> lets the caller stop it early. This chart passes neither.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(httpSource, 'const bodyResult')}/></code></pre>
    <PieceNote when="Runs on every answer the exchange said yes to.">Check 3: is the body JSON? <code
      className="monospaced">response.json()</code> hands back a promise, and the promise rejects when the body is not
      JSON. <code className="monospaced">asyncResult</code> puts that promise on the tracks, and <code
      className="monospaced">or</code> swaps the rejection for a reason of ours.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(decodedSource, 'by: schema =>', '.orElse(asyncFailure(HTTPError.CANNOT_DECODE))'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowDecoder'),
      lines.blank,
      ...carve.unit(historySource, 'const HistoryRowsDecoder')
    ]}/></code></pre>
    <PieceNote when="Runs on every body that was JSON.">Check 4: is it rows of six numbers? <code
      className="monospaced">decoded.by</code> runs a decoder over the body. <code
      className="monospaced">HistoryRowsDecoder</code> is written with schemawax. It keeps each row that is six
      numbers, and fails when the answer has rows and none of them is. <code
      className="monospaced">HistoryRowDecoder</code> checks that a row has six places, and <code
      className="monospaced">CandleFields</code>, in the next piece, checks that each one holds a number. <code
      className="monospaced">decode</code> hands back the rows, or null. <DemoLink to={maybeDefinitionAddress}><code
      className="monospaced">maybe</code></DemoLink> wraps the rows, or nothing for null. <code
      className="monospaced">map</code> makes the rows a success, and <code
      className="monospaced">orElse</code> makes nothing a failure with its reason.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(historySource, 'const CandleFields')}/></code></pre>
    <PieceNote when={pieceTimings.once}>The six numbers. <code className="monospaced">CandleFields</code> is a tuple, a
      list with a fixed number of places. Here there are six, and each has to hold a number.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(historySource, 'const toCandle = ')}/></code></pre>
    <PieceNote when="Runs for every fetched row.">Name the numbers. <code className="monospaced">toCandle</code> gives
      the six numbers of a row their names. The exchange counts time in seconds and the page counts in milliseconds, so
      the opening time is multiplied by 1,000.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(historySource, 'const toCandles = ')}/></code></pre>
    <PieceNote when="Runs on every body that passed all four checks.">Turn the list around. <code
      className="monospaced">toCandles</code> names the numbers of every row, then turns the list around, so the oldest
      candle comes first.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.between(exchangeSource, '.onSuccess(candles =>', '});')}/></code></pre>
    <PieceNote when="Runs once, when the chain ends.">Use it, or fail. <code
      className="monospaced">onSuccess</code> runs with the candles. <code className="monospaced">onFailure</code> runs
      with the reason, whichever check it came from. The page records that the candles were refused, and reports
      why.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={fetchStopLines}/></code></pre>
    <PieceNote when="Runs when the reader leaves, or asks for the same period again before the answer arrives.">Stop.
      Gives up on the request if the reader leaves, or asks for the same period again before its answer
      arrives.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(candlesSource, 'const cut = ')}/></code></pre>
    <PieceNote when="Runs each time the chart is drawn.">The cut: the moment the live candles begin. With no live
      candles yet there is no such moment, so every fetched candle is kept.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.unit(candlesSource, 'return periods.lastOf')}/>
    </code></pre>
    <PieceNote when="Runs each time the chart is drawn.">The join. <code
      className="monospaced">seed</code> holds the fetched candles and <code className="monospaced">streamed</code> the
      live ones. We take the fetched candles from before the cut, then the live ones, and <code
      className="monospaced">lastOf</code> keeps only the candles from the chart’s period: the last hour, day or week
      before the newest.</PieceNote>
  </li>
</AnnotatedListing>;
