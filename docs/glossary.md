# The site's words

The words whose meaning here a reader could mistake, and the words we stopped using. `docs/contexts.md` maps the contexts. Two contexts may use one word for two things, and the import path says which. Inside one context a word means one thing.

A word goes here when someone has mistaken it, or when a rename retires it. The idea is Martin Fowler's, in [Generated Glossary](https://martinfowler.com/bliki/GeneratedGlossary.html).

## Words we use

| Word | Context | What it means |
| --- | --- | --- |
| room | Shell | What a route shows inside the frame. A route module exports it as `Room`. |
| part | Demos | One page of a tab, with its own address and its place in the tab's order. |
| book | Demos | A tab's parts in order, with their names and addresses, as `chartsBook` is. |
| exhibit | Demos | A working example the reader can try. |
| passage | Demos | A stretch of a page's explaining words, with or without the code it explains. |
| world | Tables | Which build a page shows, with its listings and its words: `react`, or `vanilla` for plain script. |
| plain script | Demos | A build with no React in it, which the `vanilla` world shows. |
| TypeScript alone | Market | The feed's checks, history and socket written with no library. A page says “TypeScript alone”, and the code is in `plainTypeScript`. |
| bucket | Market | A stretch of time that trades are grouped by. |
| candle | Market | The trades of one bucket, folded into an opening, high, low and closing price and a volume. |
| desk | Charts | The charts a reader has chosen for the workspace, in their order, each with its period where it has one. The address keeps it. |
| lookback | Market | How far back from the newest trade a table's row counts. The `session` lookback counts every trade. |
| still | Tables, Chess, Chess club | Shown as it stands, and not moving on: a table whose numbers are filled once and don't follow the trades, or a game on a card, which can't be played there. |
| needs | Market, Roster, Lichess | What a domain is handed by the page that uses it, so that it imports nothing from the page. |
| wall | Gallery | The works one page of the Gallery shows, or where the asking for them stands. |
| piece | Gallery | One work, and the page that shows it. |

## Words we stopped using

| Word | Context | Say instead |
| --- | --- | --- |
| run | Demos | `passage`, for a stretch of explaining words. |
| station | Demos | `part`. The code that moves an old link still has the word, because saved addresses hold it. |
| door | Gallery | `museum` |
| door | Home | `page introduction`, for what the home page says of the Record, Practice or the Demos, with a link there. |
| plain TypeScript | Market | “TypeScript alone”. The code stays in `plainTypeScript`. |
| opponents | Lichess | `pairing`, for who plays whom. |
| seat | Lichess | `sign-in state`, for where a sign-in has got to. A seat there is a side of the board. |
| phase | Lichess | `sign-in state`, for where a sign-in has got to. |
| address | Lichess | `reference`, for what names a game or a challenge. An address there is a URL. |
| handler | Lichess | `listener`, for what hears a stream or its lines, and `subscription`, for how a game, its chat or the challenges are followed. |
| so far | Chess | `record`, for a game's moves and how it ended. |
| gone back | Chess, Chess club | `replay point`, for the move a game is replayed to. |
| reached | Chess club | `replay point`, for the move a game is replayed to. |
| report | Tables | `facts`, for what is known of the vanilla frame and of its trades. A report there is the move report, which a screen reader announces. |
| still | Shell | `stopped`, for a time that never passes. |
| let go | Chess | `released`, for a piece picked up and put back where it stood. The page still says “let go” to the reader. |
| placement | Chess | `board`, for what stands where. The `placement` module keeps its name: it is where a board is set out and a move is made on it. |
| judge | Chess, Chess club | `decider`, for the server that says when a game has ended. The arbiter still judges a move. |
| in passing | Chess | `enPassant`, for the capture. The page still says “in passing” to the reader. |
| last move | Shell | `last history step`, for the last push or pop, which a replace leaves as it was. A last move in Chess is the move last played. |
| modifiers | Parts | `modifier keys`, for Alt, Control and Meta held with another key. A modifier in Practice is BEM's. |
| unconfigured | Transport | `emptyEnvironment`, for the server settings with nothing set. |
| patience | Lichess | `wait length`, for how long a request to Lichess may wait, and `request timeout`, for the signal that gives it up. |
| trouble | Transport | `error phrase`, for what a page says of a request that failed. |
| sitting | Chess club | `new game id`, for the id the next new game takes, and `visit`, for the reader's arrival that gave it. |
| set up | Chess club | `gameKind`, for the facts of a game, and `gameWords`, for what the club says of it. The page still tells the reader how a game was set up. |
| left | Shell, Parts, Tables, Gallery, Chess club | In an action's name, what happened: `exited` for a page, a game or the mouse, `blurred` for a control that lost the focus, `gone` for a player, and `sent away` for a popover. Left is also a side. |
| let | Drag and drop | `gripEnded`, for a press on a grip that ends or is canceled. Let is also a present form, so `letGo` could be an order. |
| reset | Users | `restarted`, for a draft started again from a user. Reset is also a present form, so `formReset` could be an order. |
| reread | Lichess | `keptSignInChecked`, for the kept sign-in read again. Reread is also a present form. |
