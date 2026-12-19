import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {site} from '@pages/__test_support';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {openAChessGame} from '../Chess/__test_support/openAChessGame';

describe('Games', () => {
  test('the games page is named Games', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await site.titled('Games')).toBeInTheDocument();
  });

  test('the games page opens the chess club, and leads nowhere', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await site.roomSays('Chess club')).toBeVisible();
    expect(site.roomLinks()).toHaveLength(0);
  });

  test('the chess club is headed by its name', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await chessBoard.clubHeading()).toBeInTheDocument();
  });

  test('the chess club is named by its heading', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await chessBoard.clubFound()).toContainElement(await chessBoard.clubHeading());
  });

  test('the game names its two sides, White first and Black after', async () => {
    openAChessGame();

    expect(await chessBoard.sidesNamed()).toEqual(['White', 'Black']);
  });

  test('should say White is to move when a game starts', async () => {
    openAChessGame();

    expect(await chessBoard.turnSaid()).toBe('White to move');
  });

  test('should say Black is to move once White has moved', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessBoard.turnSaid()).toBe('Black to move');
  });

  test('should mark White as the side to move when a game starts', async () => {
    openAChessGame();

    expect(await chessBoard.sidesMarkedToMove()).toEqual(['White']);
  });

  test('should mark Black as the side to move once White has moved', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessBoard.sidesMarkedToMove()).toEqual(['Black']);
  });

  test('should read Black’s name before the words that it is to move', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black to move']);
  });

  test('should tell a screen reader the move and then the turn', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessBoard.heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should tell a screen reader whose move it is before the first move', async () => {
    openAChessGame();

    expect(await chessBoard.heard()).toBe('White to move');
  });

  test('should tell a screen reader which piece was picked up, and that it was let go', async () => {
    openAChessGame();

    await chessBoard.press('e2');
    expect(await chessBoard.heard()).toBe('White pawn, e2, picked up');
    await chessBoard.escape();

    expect(await chessBoard.heard()).toBe('White pawn, e2, let go');
  });

  test('should ask before starting again once a move has been played', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    await chessBoard.chooseStartAgain();

    expect(chessBoard.question()).toHaveAccessibleDescription('The board goes back to the start. This game is not kept.');
  });

  test('should keep the game on the board while it asks', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    await chessBoard.chooseStartAgain();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should put the pieces back once the players say to start again', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.chooseStartAgain();

    await chessBoard.answer('Start again');

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should close the question once the players say to start again', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.chooseStartAgain();

    await chessBoard.answer('Start again');

    expect(chessBoard.questionIfAny()).not.toBeInTheDocument();
  });

  test('should keep a picked piece in hand when the players keep playing', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.press('e7');
    await chessBoard.chooseStartAgain();

    await chessBoard.answer('Keep playing');

    expect(await chessBoard.nameOf('e7')).toBe('e7, black pawn, picked up');
  });

  test('should start again without asking when no move has been played', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.chooseStartAgain();

    expect(chessBoard.questionIfAny()).not.toBeInTheDocument();
  });

  test('should let go of a picked piece when starting again with no move played', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.chooseStartAgain();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('the games page sets a game of chess for two players at one screen', async () => {
    openAChessGame();

    expect(await chessBoard.gameFound()).toContainElement(await chessBoard.found());
  });
});

describe('the moves of the game', () => {
  test('should be none before the first move', async () => {
    openAChessGame();

    expect(await chessBoard.movesHeard()).toEqual([]);
  });

  test('should be read to a screen reader in words, White’s and then Black’s', async () => {
    openAChessGame();
    await chessBoard.press('g1');
    await chessBoard.press('f3');
    await chessBoard.press('e7');

    await chessBoard.press('e5');

    expect(await chessBoard.movesHeard()).toEqual([['1.', 'knight to f3, Nf3', 'pawn to e5, e5']]);
  });

  test('should leave Black’s place empty until Black has moved', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessBoard.movesHeard()).toEqual([['1.', 'pawn to e4, e4']]);
  });

  test('should be cleared when the players start again', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    await chessBoard.chooseStartAgain();
    await chessBoard.answer('Start again');

    expect(await chessBoard.movesHeard()).toEqual([]);
  });
});

describe('the moves from the keyboard', () => {
  const afterThreeMoves = async (): Promise<void> => {
    openAChessGame();
    await chessBoard.pressInTurn('e2', 'e4', 'e7', 'e5', 'g1', 'f3');
    await chessBoard.tabIntoTheMoves();
  };

  test('should take Tab to the newest move', async () => {
    await afterThreeMoves();

    expect(await chessBoard.playedMove('knight to f3, Nf3')).toHaveFocus();
  });

  test('should go to the move before with the left arrow', async () => {
    await afterThreeMoves();

    await chessBoard.moveKey('ArrowLeft');

    expect(await chessBoard.playedMove('pawn to e5, e5')).toHaveFocus();
  });

  test('should go to the move after with the right arrow', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('Home');

    await chessBoard.moveKey('ArrowRight');

    expect(await chessBoard.playedMove('pawn to e5, e5')).toHaveFocus();
  });

  test('should go to the same side’s move before with the up arrow', async () => {
    await afterThreeMoves();

    await chessBoard.moveKey('ArrowUp');

    expect(await chessBoard.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should go to the same side’s move after with the down arrow', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('Home');

    await chessBoard.moveKey('ArrowDown');

    expect(await chessBoard.playedMove('knight to f3, Nf3')).toHaveFocus();
  });

  test('should go to the first move with Home', async () => {
    await afterThreeMoves();

    await chessBoard.moveKey('Home');

    expect(await chessBoard.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should go to the newest move with End', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('Home');

    await chessBoard.moveKey('End');

    expect(await chessBoard.playedMove('knight to f3, Nf3')).toHaveFocus();
  });

  test('should take Tab out of the list from a move the arrows reached', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('Home');

    await chessBoard.tabOut();

    expect(await chessBoard.focusIsInTheMoves()).toBe(false);
  });

  test('should take Tab back to the move the arrows reached', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('Home');
    await chessBoard.tabBack();

    await chessBoard.tabOut();

    expect(await chessBoard.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should take Tab to the newest move again once another is played', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('Home');
    await chessBoard.press('d7');
    await chessBoard.press('d6');

    await chessBoard.tabIntoTheMoves();

    expect(await chessBoard.playedMove('pawn to d6, d6')).toHaveFocus();
  });

  test('should stay on a move with no move after it on the same side', async () => {
    await afterThreeMoves();
    await chessBoard.moveKey('ArrowLeft');

    await chessBoard.moveKey('ArrowDown');

    expect(await chessBoard.playedMove('pawn to e5, e5')).toHaveFocus();
  });
});

describe('a move in words', () => {
  const inWords = 'Knight to King’s Bishop three';

  const afterAKnightMove = async (): Promise<void> => {
    openAChessGame();
    await chessBoard.pressInTurn('g1', 'f3');
  };

  test('should stay hidden until a player asks', async () => {
    await afterAKnightMove();

    expect(await chessBoard.wordsOfTheMove(inWords)).not.toBeVisible();
  });

  test('should show while the mouse rests on the move', async () => {
    await afterAKnightMove();

    await chessBoard.pointAtMove('knight to f3, Nf3');

    const words = await chessBoard.wordsOfTheMove(inWords);
    await waitFor(() => expect(words).toBeVisible());
  });

  test('should hide once the mouse leaves the move', async () => {
    await afterAKnightMove();
    await chessBoard.pointAtMove('knight to f3, Nf3');
    const words = await chessBoard.wordsOfTheMove(inWords);
    await waitFor(() => expect(words).toBeVisible());

    await chessBoard.pointAwayFromMove('knight to f3, Nf3');

    expect(words).not.toBeVisible();
  });

  test('should show when the keyboard reaches the move', async () => {
    await afterAKnightMove();

    await chessBoard.tabIntoTheMoves();

    expect(await chessBoard.wordsOfTheMove(inWords)).toBeVisible();
  });

  test('should show when the move is pressed', async () => {
    await afterAKnightMove();

    await chessBoard.pressMove('knight to f3, Nf3');

    expect(await chessBoard.wordsOfTheMove(inWords)).toBeVisible();
  });
});

describe('the chess board', () => {
  test('should name each of its sixty-four squares, a to h down and 1 to 8 across, with what stands on it', async () => {
    openAChessGame();

    const names = await chessBoard.squareNames();

    expect([names.length, names[0], names[1], names[2], names[8], names[63]])
      .toEqual([64, 'a1, white rook', 'a2, white pawn', 'a3, empty', 'b1, white knight', 'h8, black rook']);
  });

  test('should take Tab to its one tab stop, on e2', async () => {
    openAChessGame();

    await chessBoard.tabInto();

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should let Tab leave the board from its one tab stop', async () => {
    openAChessGame();
    await chessBoard.tabInto();

    await chessBoard.tabOut();

    expect(await chessBoard.holdsFocus()).toBe(false);
  });

  test('should move the reader’s place to the next square with an arrow key', async () => {
    openAChessGame();
    await chessBoard.tabInto();

    await chessBoard.step('ArrowDown');

    expect(await chessBoard.square('f2')).toHaveFocus();
  });

  test('should step from a square pressed and slid off before letting go', async () => {
    openAChessGame();
    await chessBoard.pressAndSlideOff('c7');

    await chessBoard.step('ArrowRight');

    expect(await chessBoard.square('c8')).toHaveFocus();
  });

  test('should leave Alt with an arrow key to the browser', async () => {
    openAChessGame();
    await chessBoard.tabInto();

    await chessBoard.stepHolding('Alt', 'ArrowRight');

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should leave Control with an arrow key to the browser', async () => {
    openAChessGame();
    await chessBoard.tabInto();

    await chessBoard.stepHolding('Control', 'ArrowRight');

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should leave Meta with an arrow key to the browser', async () => {
    openAChessGame();
    await chessBoard.tabInto();

    await chessBoard.stepHolding('Meta', 'ArrowLeft');

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should describe its keys', async () => {
    openAChessGame();

    expect(await chessBoard.found()).toHaveAccessibleDescription();
  });

  test('should name a pressed piece as picked up', async () => {
    openAChessGame();

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn, picked up');
  });

  test('should move a picked piece to the empty square pressed next', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect([await chessBoard.nameOf('e4'), await chessBoard.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should take the other side’s piece when a picked piece is put on it', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.press('d7');
    await chessBoard.press('d5');
    await chessBoard.press('e4');

    await chessBoard.press('d5');

    expect(await chessBoard.nameOf('d5')).toBe('d5, white pawn');
  });

  test('should ask what a pawn becomes when it reaches the last row', async () => {
    openAChessGame();

    await chessBoard.bringAPawnToTheLastRow();

    expect(chessBoard.promotionOffers()).toEqual(['Queen', 'Rook', 'Bishop', 'Knight']);
  });

  test('should stand the piece the player chose on the last row', async () => {
    openAChessGame();
    await chessBoard.bringAPawnToTheLastRow();

    await chessBoard.become('Knight');

    expect(await chessBoard.nameOf('b8')).toBe('b8, white knight');
  });

  test('should close the choice once a piece is chosen', async () => {
    openAChessGame();
    await chessBoard.bringAPawnToTheLastRow();

    await chessBoard.become('Queen');

    expect(chessBoard.promotionIfAny()).not.toBeInTheDocument();
  });

  test('should put the player back on the pawn when they take the move back', async () => {
    openAChessGame();
    await chessBoard.bringAPawnToTheLastRow();

    await chessBoard.takeTheMoveBack();

    await waitFor(async () => expect(await chessBoard.square('b7')).toHaveFocus());
    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn');
  });

  test('should take a pawn in passing off the board', async () => {
    openAChessGame();
    await chessBoard.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5');

    await chessBoard.pressInTurn('e5', 'd6');

    expect(await chessBoard.nameOf('d6')).toBe('d6, white pawn');
    expect(await chessBoard.nameOf('d5')).toBe('d5, empty');
  });

  test('should turn away taking in passing one move later', async () => {
    openAChessGame();
    await chessBoard.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'h2', 'h3', 'h7', 'h6');

    await chessBoard.pressInTurn('e5', 'd6');

    expect(await chessBoard.nameOf('d6')).toBe('d6, empty');
    expect(await chessBoard.resultSaid('That move was turned away. A pawn moves forward one square, or two '
      + 'from its starting square, when the way is empty. It takes one square forward on a diagonal.')).toBeVisible();
  });

  test('should move the rook with the king when a player castles', async () => {
    openAChessGame();
    await chessBoard.makeRoomToCastle();

    await chessBoard.pressInTurn('e1', 'g1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, white king');
    expect(await chessBoard.nameOf('f1')).toBe('f1, white rook');
  });

  test('should say what castling needs to a player whose king has moved', async () => {
    openAChessGame();
    await chessBoard.makeRoomToCastle();
    await chessBoard.pressInTurn('e1', 'e2', 'a7', 'a6', 'e2', 'e1', 'a6', 'a5');

    await chessBoard.pressInTurn('e1', 'g1');

    expect(await chessBoard.nameOf('e1')).toBe('e1, white king, picked up');
    expect(await chessBoard.resultSaid('That move was turned away. To castle, the king and that rook '
      + 'must not have moved, the squares between them must be empty, and the king must not be in check '
      + 'or cross an attacked square.')).toBeVisible();
  });

  test('should not offer castling across an attacked square', async () => {
    openAChessGame();
    await chessBoard.pressInTurn(
      'g2', 'g3', 'b7', 'b6', 'f1', 'h3', 'c8', 'a6', 'g1', 'f3', 'h7', 'h6', 'e2', 'e4', 'g7', 'g6'
    );

    await chessBoard.press('e1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, empty');
  });

  test('should say that Black is in check, on the page and on the king’s square', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.press('f7');
    await chessBoard.press('f6');
    await chessBoard.press('d1');

    await chessBoard.press('h5');

    expect(await chessBoard.resultSaid('Check. Black to move')).toBeVisible();
    expect(await chessBoard.nameOf('e8')).toBe('e8, black king, in check');
  });

  test('should offer only a new game after a checkmate', async () => {
    openAChessGame();
    await chessBoard.press('f2');
    await chessBoard.press('f3');
    await chessBoard.press('e7');
    await chessBoard.press('e5');
    await chessBoard.press('g2');
    await chessBoard.press('g4');
    await chessBoard.press('d8');

    await chessBoard.press('h4');

    expect(await chessBoard.resultSaid('Checkmate. Black wins.')).toBeVisible();
    expect(await chessBoard.menuOffers()).toEqual(['Start again']);
  });

  test('should say that a draw can be claimed the third time a position comes up', async () => {
    openAChessGame();

    await chessBoard.bringThePositionUpThreeTimes();

    expect(chessBoard.claimIfAny()).toHaveTextContent(
      'This position has come up three times. Either player can claim a draw from the Game menu.'
    );
    expect(await chessBoard.menuOffers()).toEqual(['Claim a draw', 'Agree a draw', 'White resigns', 'Start again']);
  });

  test('should end in a draw when a player claims one, and take no more moves', async () => {
    openAChessGame();
    await chessBoard.bringThePositionUpThreeTimes();

    await chessBoard.chooseFromTheMenu('Claim a draw');

    expect(await chessBoard.resultSaid('The same position came up three times, and a draw was claimed.')).toBeVisible();
    expect(chessBoard.claimIfAny()).not.toBeInTheDocument();
    await chessBoard.press('e2');
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should stop offering the claim once the players play on to a new position', async () => {
    openAChessGame();
    await chessBoard.bringThePositionUpThreeTimes();

    await chessBoard.pressInTurn('e2', 'e4');

    expect(chessBoard.claimIfAny()).not.toBeInTheDocument();
    expect(await chessBoard.menuOffers()).toEqual(['Agree a draw', 'Black resigns', 'Start again']);
  });

  test('should say why a press was turned away in the claim’s place until a piece is picked up', async () => {
    openAChessGame();
    await chessBoard.bringThePositionUpThreeTimes();

    await chessBoard.press('e7');

    expect(chessBoard.reasonIfAny()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
    expect(chessBoard.claimIfAny()).not.toBeInTheDocument();
    await chessBoard.press('e2');
    expect(chessBoard.claimIfAny()).toBeVisible();
  });

  test('should let go of a picked piece with Escape', async () => {
    openAChessGame();
    await chessBoard.press('e2');

    await chessBoard.escape();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should pick up and put down with Enter', async () => {
    openAChessGame();
    await chessBoard.tabInto();
    await chessBoard.enter();
    await chessBoard.step('ArrowRight');
    await chessBoard.step('ArrowRight');

    await chessBoard.enter();

    expect([await chessBoard.nameOf('e4'), await chessBoard.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should make a pressed square the board’s tab stop', async () => {
    openAChessGame();
    await chessBoard.press('c7');

    await chessBoard.tabOut();
    await chessBoard.tabBack();

    expect(await chessBoard.square('c7')).toHaveFocus();
  });

  test('should offer a draw, White’s resigning and starting again on White’s move', async () => {
    openAChessGame();

    expect(await chessBoard.menuOffers()).toEqual(['Agree a draw', 'White resigns', 'Start again']);
  });

  test('should say why a press on the other side’s piece was turned away', async () => {
    openAChessGame();

    await chessBoard.press('e7');

    expect(chessBoard.reasonIfAny()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
  });

  test('should tell a screen reader why a press was turned away', async () => {
    openAChessGame();

    await chessBoard.press('e7');

    expect(await chessBoard.heard()).toBe('Black pawn, e7. That piece is Black’s, and it is White’s move.');
  });

  test('should give no reason until a press is turned away', async () => {
    openAChessGame();

    await chessBoard.press('e2');

    expect(chessBoard.reasonIfAny()).not.toBeInTheDocument();
  });

  test('should clear the reason with Escape', async () => {
    openAChessGame();
    await chessBoard.press('e7');

    await chessBoard.escape();

    expect(chessBoard.reasonIfAny()).not.toBeInTheDocument();
  });

  test('should say why a press was turned away once the game has ended', async () => {
    openAChessGame();
    await chessBoard.chooseFromTheMenu('Agree a draw');

    await chessBoard.press('e2');

    expect(chessBoard.reasonIfAny()).toHaveTextContent('The game is over, so no piece can move.');
  });

  test('should offer Black’s resigning on Black’s move', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    expect(await chessBoard.menuOffers()).toEqual(['Agree a draw', 'Black resigns', 'Start again']);
  });

  test('should say who resigned and who wins', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    await chessBoard.chooseFromTheMenu('Black resigns');

    expect(await chessBoard.resultSaid('Black resigned. White wins.')).toBeVisible();
  });

  test('should say that the players agreed a draw', async () => {
    openAChessGame();

    await chessBoard.chooseFromTheMenu('Agree a draw');

    expect(await chessBoard.resultSaid('The players agreed a draw.')).toBeVisible();
  });

  test('should tell a screen reader the result alone', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    await chessBoard.chooseFromTheMenu('Black resigns');

    expect(await chessBoard.heard()).toBe('Black resigned. White wins.');
  });

  test('should mark neither side to move once the game has ended', async () => {
    openAChessGame();

    await chessBoard.chooseFromTheMenu('White resigns');

    expect(await chessBoard.sidesMarkedToMove()).toEqual([]);
  });

  test('should pick nothing up once the game has ended', async () => {
    openAChessGame();
    await chessBoard.chooseFromTheMenu('White resigns');

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say that a square does nothing once the game has ended', async () => {
    openAChessGame();

    await chessBoard.chooseFromTheMenu('White resigns');

    expect(await chessBoard.square('e2')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should not say that a square does nothing while the game is on', async () => {
    openAChessGame();

    expect(await chessBoard.square('e2')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should still step between squares once the game has ended', async () => {
    openAChessGame();
    await chessBoard.chooseFromTheMenu('White resigns');
    await chessBoard.press('e2');

    await chessBoard.step('ArrowRight');

    expect(await chessBoard.square('e3')).toHaveFocus();
  });

  test('should offer only starting again once the game has ended', async () => {
    openAChessGame();

    await chessBoard.chooseFromTheMenu('Agree a draw');

    expect(await chessBoard.menuOffers()).toEqual(['Start again']);
  });

  test('should start again without asking once the game has ended', async () => {
    openAChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.chooseFromTheMenu('Agree a draw');

    await chessBoard.chooseStartAgain();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
    expect(chessBoard.questionIfAny()).not.toBeInTheDocument();
  });

  test('should keep the tab stop on the square the reader moved to', async () => {
    openAChessGame();
    await chessBoard.tabInto();
    await chessBoard.step('ArrowRight');

    await chessBoard.tabBack();
    await chessBoard.tabInto();

    expect(await chessBoard.square('e3')).toHaveFocus();
  });
});
