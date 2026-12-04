import {FC} from 'react';
import {AnnotatedListing, carve, InkedLines, lines, Piece, PieceCode, PieceNote} from '../../Recipe';
import exchangeSource from '../../Market/exchange.ts?sample';
import coinbaseSource from '../../Market/coinbase.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../charts-book';

const priceLinePart = chartsBook.ordinalOf('price');
const heldForThePage = `// … held for the page, which part ${priceLinePart} explains`;

export const SocketListing: FC = () => <AnnotatedListing heading="Script · what it means, and when it runs">
  <Piece>
    <PieceCode><InkedLines label="TS"
      lines={carve.between(exchangeSource, 'const stream = streaming(address', 'const stream = streaming(address')}/>
    </PieceCode>
    <PieceNote when="Runs once, when the page asks for the feed.">Open. streaming opens the WebSocket, and hands back a
      value we can chain the next four steps onto. The second argument makes the reason to report if the connection
      never opens.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={carve.between(exchangeSource, '.onOpen(socket', '})')}/></PieceCode>
    <PieceNote when="Runs once, when the connection opens.">Subscribe. Once the connection is open, we send one message
      asking for one product’s matches, and tell the page the feed is open. subscribeTo writes that request as
      JSON.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.elidedFrom(carve.between(exchangeSource, '.onMessage(event', '.map(arriving.hold))'),
        '.map(arriving.hold))', heldForThePage), lines.plain(')')
    ]}/>
    </PieceCode>
    <PieceNote when="Runs on every message.">Receive. decodeTrade hands back a Maybe: the trade, or nothing
      when a check failed. <code className="monospaced">map</code> runs its function only when the Maybe holds a
      value, so only a trade reaches <code className="monospaced">arriving.hold</code>. Use <code
      className="monospaced">mBind</code> for a step that returns a Maybe of its own, and <code
      className="monospaced">map</code> for one that returns a plain value. <code
      className="monospaced">orElse</code> gives back what the Maybe holds, or the value you pass it when it holds
      nothing. Receive doesn’t need it, since a message that held nothing is simply not kept. Only a trade is held for
      the page, which <DemoLink to={chartsBook.address('price')}>part {priceLinePart}</DemoLink> explains.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS"
      lines={carve.between(coinbaseSource, 'const decodeTrade', 'attempt((): unknown => JSON.parse(String(raw)))')}/>
    </PieceCode>
    <PieceNote when="Runs on every message.">Check 1: is it JSON? JSON.parse throws when the text is not JSON. attempt
      runs the parse, and hands back nothing if it throws. Every later step is then passed by.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.between(coinbaseSource, '.mBind(json => maybe(MatchDecoder', '.mBind(json => maybe(MatchDecoder'),
      lines.blank,
      ...carve.unit(coinbaseSource, 'const tradeFields'), lines.blank,
      ...carve.unit(coinbaseSource, 'const MatchDecoder')
    ]}/></PieceCode>
    <PieceNote when="Runs on every message that parsed.">Check 2: is it a match? MatchDecoder lists each field a match
      has and its kind. We write it with schemawax, a small library for checking data that comes from outside the page.
      decode hands back the match, or null. maybe turns null into a Maybe holding nothing, and mBind runs its function
      only when the step before handed on a value.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.between(coinbaseSource, '.mBind(toTrade);', '.mBind(toTrade);'), lines.blank,
      ...carve.unit(coinbaseSource, 'const numberIn'), lines.blank,
      ...carve.unit(coinbaseSource, 'const toTrade')
    ]}/></PieceCode>
    <PieceNote when="Runs on every message that is a match.">Check 3: are its numbers real? Number and Date.parse hand
      back NaN, JavaScript’s value for not a number, when the text is not a number or a time. Number reads blank
      text as 0 and too large a number as Infinity, so numberIn turns both into NaN first. toTrade hands back nothing
      when any of the three is NaN, and a Maybe holding the trade when all are real.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS" lines={[
      ...carve.elided(carve.between(exchangeSource, '.onClose(() => {', 'onTrouble(trouble);'), 'arriving.handOver()',
        'dispatch(marketActions.feedFailed())', heldForThePage), lines.plain('});')
    ]}/></PieceCode>
    <PieceNote when="Runs if the exchange hangs up or refuses.">Fail. onClose runs when a connection that opened comes
      to an end. onFailure runs when it never opens, with the reason made in the Open step. Either way the page records
      that the feed has failed, and reports what went wrong.</PieceNote>
  </Piece>
  <Piece>
    <PieceCode><InkedLines label="TS"
      lines={carve.elided(carve.between(exchangeSource, 'return () => {', '};'), 'arriving.discard()', 'stream.close()',
        heldForThePage)}/></PieceCode>
    <PieceNote when="Runs when the reader leaves the demos.">Stop. A way to close the connection. A close we ask for is
      quiet: neither onClose nor onFailure runs.</PieceNote>
  </Piece>
</AnnotatedListing>;
