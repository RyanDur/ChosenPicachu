import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../tutorial/AnnotatedListing';
import exchangeSource from '@components/market/exchange.ts?sample';
import coinbaseSource from '@components/market/coinbase.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../partPages';
import {pieceTimings} from '../pieceTimings';
import {heldTradesHeadingId} from './heldTradesHeadingId';

const heldForThePage = '// … held for the page, which the section below explains';
const handedToTheStore = '// … hands the trades still held to the store, which the section below explains';

export const MaybeListing: FC = () => <AnnotatedListing heading={listingHeadings.script}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.between(exchangeSource, 'const stream = streaming(address', 'const stream = streaming(address')}/>
    </code></pre>
    <PieceNote when="Runs once, when the page asks for the feed.">Open. <code
      className="monospaced">streaming</code> opens the <code className="monospaced">WebSocket</code>, and hands back
      a value we chain <code className="monospaced">onOpen</code>, <code className="monospaced">onMessage</code>, <code
      className="monospaced">onClose</code> and <code className="monospaced">onFailure</code> onto. The second argument
      makes the reason to report if the connection never opens.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(exchangeSource, '.onOpen(socket', '})')}/></code></pre>
    <PieceNote when="Runs once, when the connection opens.">Subscribe. Once the connection is open, we send one message
      asking for one product’s matches, and tell the page the feed is open. <code
      className="monospaced">subscribeTo</code> writes that request as JSON.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.notedAfter(carve.between(exchangeSource, '.onMessage(event', '.map(arriving.hold))'),
        '.map(arriving.hold))', heldForThePage)
    ]}/>
    </code></pre>
    <PieceNote when="Runs on every message.">Receive. <code
      className="monospaced">decodeTrade</code> hands back a Maybe: the trade, or nothing when a check failed. <code
      className="monospaced">map</code> runs its function only when the Maybe holds a
      value, so only a trade reaches <code className="monospaced">arriving.hold</code>. Use <code
      className="monospaced">mBind</code> for a step that returns a Maybe of its own, and <code
      className="monospaced">map</code> for one that returns a plain value. <code
      className="monospaced">orElse</code> gives back what the Maybe holds, or the value you pass it when it holds
      nothing. Receive doesn’t need it, since a message that held nothing is simply not kept. Only a trade is held for
      the page, as explained below in <DemoLink to={chartsBook.address(chartsBook.tradeSocketPart)}
      heading={heldTradesHeadingId}>how the trades are held and handed to the store</DemoLink>.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.between(coinbaseSource, 'const decodeTrade', 'attempt((): unknown => JSON.parse(String(raw)))')}/>
    </code></pre>
    <PieceNote when="Runs on every message.">Check 1: is it JSON? <code className="monospaced">JSON.parse</code> throws
      when the text is not JSON. <code className="monospaced">attempt</code> runs the parse, and hands back nothing if
      it throws. Every later step is then passed by.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.between(coinbaseSource, '.mBind(json => maybe(MatchDecoder', '.mBind(json => maybe(MatchDecoder')}/>
    </code></pre>
    <PieceNote when="Runs on every message that parsed.">Check 2: is it a match? <code
      className="monospaced">MatchDecoder</code>, in the next piece, says what a match holds. Its <code
      className="monospaced">decode</code> hands back the match, or <code className="monospaced">null</code>. <code
      className="monospaced">maybe</code> turns <code className="monospaced">null</code> into a Maybe holding nothing,
      and <code className="monospaced">mBind</code> runs its function only when the step before handed on a
      value.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(coinbaseSource, 'const tradeFields'), lines.blank,
      ...carve.unit(coinbaseSource, 'const MatchDecoder')
    ]}/></code></pre>
    <PieceNote when={pieceTimings.once}>The decoder. <code className="monospaced">MatchDecoder</code> lists each field a
      match has and its kind. We write it with schemawax, a small library for checking data that comes from outside the
      page.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(coinbaseSource, '.mBind(toTrade);', '.mBind(toTrade);'), lines.blank,
      ...carve.unit(coinbaseSource, 'const numberIn'), lines.blank,
      ...carve.unit(coinbaseSource, 'const toTrade')
    ]}/></code></pre>
    <PieceNote when="Runs on every message that is a match.">Check 3: are its numbers real? <code
      className="monospaced">Number</code> and <code className="monospaced">Date.parse</code> hand back <code
      className="monospaced">NaN</code>, JavaScript’s value for not a number, when the text is not a number or a
      time. <code className="monospaced">Number</code> reads blank text as 0 and too large a number as <code
      className="monospaced">Infinity</code>, so <code className="monospaced">numberIn</code> turns both into <code
      className="monospaced">NaN</code> first. <code className="monospaced">toTrade</code> hands back nothing when
      any of the three is <code className="monospaced">NaN</code>, and a Maybe holding the trade when all are
      real.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(coinbaseSource, 'const takerSideOf')}/></code></pre>
    <PieceNote when="Runs on every match whose numbers are real.">Flip. Coinbase marks each match with the side of the
      order that was waiting, so a mark of sell means a buyer came and took it. The decoder lets a match through only
      when that mark is buy or sell. <code
      className="monospaced">takerSideOf</code> flips the mark, so each trade keeps the side of the trader who took
      it, as <code className="monospaced">takerSide</code>.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.elided(carve.between(exchangeSource, '.onClose(() => {', 'onTrouble(trouble);'), 'arriving.handOver()',
        'dispatch(marketActions.feedFailed())', handedToTheStore), lines.plain('});')
    ]}/></code></pre>
    <PieceNote when="Runs if the exchange hangs up or refuses.">Fail. <code className="monospaced">onClose</code> runs
      when a connection that opened comes to an end. <code className="monospaced">onFailure</code> runs when it never
      opens, with the reason made in the Open step. Either way the page records that the feed has failed, and reports
      what went wrong.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS"
      lines={carve.between(exchangeSource, 'return () => {', '};')}/></code></pre>
    <PieceNote when="Runs when the reader leaves the demos.">Stop. A way to close the connection. A close we ask for is
      quiet: neither <code className="monospaced">onClose</code> nor <code
      className="monospaced">onFailure</code> runs.</PieceNote>
  </li>
</AnnotatedListing>;
