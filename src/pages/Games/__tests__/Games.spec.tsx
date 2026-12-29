import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {site} from '@pages/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {openAChessGame} from '../Chess/__test_support/openAChessGame';

describe('Games', () => {
  test('the games page is named Games', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await site.titled('Games')).toBeInTheDocument();
  });

  test('the games page opens the chess club', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await site.roomSays('Chess club')).toBeVisible();
  });

  test('the chess club is headed by its name', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await chessGame.clubHeading()).toBeInTheDocument();
  });

  test('the chess club is named by its heading', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await chessGame.clubFound()).toContainElement(await chessGame.clubHeading());
  });

  test('the game names its two sides, White first and Black after', async () => {
    openAChessGame();

    expect(await chessGame.sidesNamed()).toEqual(['White', 'Black']);
  });

  test('should say White is to move when a game starts', async () => {
    openAChessGame();

    expect(await chessGame.turnSaid()).toBe('White to move');
  });

  test('should say Black is to move once White has moved', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.turnSaid()).toBe('Black to move');
  });

  test('should mark White as the side to move when a game starts', async () => {
    openAChessGame();

    expect(await chessGame.sidesMarkedToMove()).toEqual(['White']);
  });

  test('should mark Black as the side to move once White has moved', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.sidesMarkedToMove()).toEqual(['Black']);
  });

  test('should read Black’s name before the words that it is to move', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.sidesRead()).toEqual(['White', 'Black to move']);
  });

  test('should tell a screen reader the move and then the turn', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should tell a screen reader whose move it is before the first move', async () => {
    openAChessGame();

    expect(await chessGame.heard()).toBe('White to move');
  });

  test('should tell a screen reader which piece was picked up, and that it was let go', async () => {
    openAChessGame();

    await chessGame.press('e2');
    expect(await chessGame.heard()).toBe('White pawn, e2, picked up');
    await chessGame.escape();

    expect(await chessGame.heard()).toBe('White pawn, e2, let go');
  });

  test('the games page sets a game of chess for two players at one screen', async () => {
    openAChessGame();

    expect(await chessGame.gameFound()).toContainElement(await chessGame.found());
  });
});

describe('the moves of the game', () => {
  test('should be none before the first move', async () => {
    openAChessGame();

    expect(await chessGame.movesHeard()).toEqual([]);
  });

  test('should be read to a screen reader in words, White’s and then Black’s', async () => {
    openAChessGame();
    await chessGame.press('g1');
    await chessGame.press('f3');
    await chessGame.press('e7');

    await chessGame.press('e5');

    expect(await chessGame.movesHeard()).toEqual([['1.', 'knight to f3, Nf3', 'pawn to e5, e5']]);
  });

  test('should be written in chess notation', async () => {
    openAChessGame();

    await chessGame.pressInTurn('g1', 'f3', 'e7', 'e5', 'f3', 'e5');

    expect(await chessGame.wordsOfTheMove('Nf3')).toBeVisible();
    expect(await chessGame.wordsOfTheMove('e5')).toBeVisible();
    expect(await chessGame.wordsOfTheMove('Nxe5')).toBeVisible();
  });

  test('should leave Black’s place empty until Black has moved', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.movesHeard()).toEqual([['1.', 'pawn to e4, e4']]);
  });

  test('should tell a screen reader the move shown is the current step while the game goes on', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.playedMove('pawn to e4, e4')).toHaveAttribute('aria-current', 'step');
  });
});

describe('the moves from the keyboard', () => {
  const afterThreeMoves = async (): Promise<void> => {
    openAChessGame();
    await chessGame.pressInTurn('e2', 'e4', 'e7', 'e5', 'g1', 'f3');
    await chessGame.tabIntoTheMoves();
  };

  test('should take Tab to the newest move', async () => {
    await afterThreeMoves();

    expect(await chessGame.playedMove('knight to f3, Nf3')).toHaveFocus();
  });

  test('should go to the move before with the left arrow', async () => {
    await afterThreeMoves();

    await chessGame.moveKey('ArrowLeft');

    expect(await chessGame.playedMove('pawn to e5, e5')).toHaveFocus();
  });

  test('should go to the move after with the right arrow', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('Home');

    await chessGame.moveKey('ArrowRight');

    expect(await chessGame.playedMove('pawn to e5, e5')).toHaveFocus();
  });

  test('should go to the same side’s move before with the up arrow', async () => {
    await afterThreeMoves();

    await chessGame.moveKey('ArrowUp');

    expect(await chessGame.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should go to the same side’s move after with the down arrow', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('Home');

    await chessGame.moveKey('ArrowDown');

    expect(await chessGame.playedMove('knight to f3, Nf3')).toHaveFocus();
  });

  test('should go to the first move with Home', async () => {
    await afterThreeMoves();

    await chessGame.moveKey('Home');

    expect(await chessGame.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should go to the newest move with End', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('Home');

    await chessGame.moveKey('End');

    expect(await chessGame.playedMove('knight to f3, Nf3')).toHaveFocus();
  });

  test('should take Tab out of the list from a move the arrows reached', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('Home');

    await chessGame.tabOut();

    expect(await chessGame.focusIsInTheMoves()).toBe(false);
  });

  test('should take Tab back to the move the arrows reached', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('Home');
    await chessGame.tabBack();

    await chessGame.tabOut();

    expect(await chessGame.playedMove('pawn to e4, e4')).toHaveFocus();
  });

  test('should take Tab to the newest move again once another is played', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('Home');
    await chessGame.press('d7');
    await chessGame.press('d6');

    await chessGame.tabIntoTheMoves();

    expect(await chessGame.playedMove('pawn to d6, d6')).toHaveFocus();
  });

  test('should stay on a move with no move after it on the same side', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('ArrowLeft');

    await chessGame.moveKey('ArrowDown');

    expect(await chessGame.playedMove('pawn to e5, e5')).toHaveFocus();
  });

  test('should leave the focus on the board when a move is made after an arrow key in the moves', async () => {
    await afterThreeMoves();
    await chessGame.moveKey('ArrowLeft');

    await chessGame.pressInTurn('b8', 'c6');

    expect(await chessGame.square('c6')).toHaveFocus();
  });
});

describe('a move in words', () => {
  const inWords = 'Knight to King’s Bishop three';

  const afterAKnightMove = async (): Promise<void> => {
    openAChessGame();
    await chessGame.pressInTurn('g1', 'f3');
  };

  test('should stay hidden until a player asks', async () => {
    await afterAKnightMove();

    expect(await chessGame.wordsOfTheMove(inWords)).not.toBeVisible();
  });

  test('should show while the mouse rests on the move', async () => {
    await afterAKnightMove();

    await chessGame.pointAtMove('knight to f3, Nf3');

    const words = await chessGame.wordsOfTheMove(inWords);
    await waitFor(() => expect(words).toBeVisible());
  });

  test('should hide once the mouse leaves the move', async () => {
    await afterAKnightMove();
    await chessGame.pointAtMove('knight to f3, Nf3');
    const words = await chessGame.wordsOfTheMove(inWords);
    await waitFor(() => expect(words).toBeVisible());

    await chessGame.pointAwayFromMove('knight to f3, Nf3');

    expect(words).not.toBeVisible();
  });

  test('should show when the keyboard reaches the move', async () => {
    await afterAKnightMove();

    await chessGame.tabIntoTheMoves();

    expect(await chessGame.wordsOfTheMove(inWords)).toBeVisible();
  });

  test('should show when the move is pressed', async () => {
    await afterAKnightMove();

    await chessGame.pressMove('knight to f3, Nf3');

    expect(await chessGame.wordsOfTheMove(inWords)).toBeVisible();
  });
});

describe('the chess board', () => {
  test('should name each of its sixty-four squares, a to h down and 1 to 8 across, with what stands on it', async () => {
    openAChessGame();

    const names = await chessGame.squareNames();

    expect([names.length, names[0], names[1], names[2], names[8], names[63]])
      .toEqual([64, 'a1, white rook', 'a2, white pawn', 'a3, empty', 'b1, white knight', 'h8, black rook']);
  });

  test('should take Tab to its one tab stop, on e2', async () => {
    openAChessGame();

    await chessGame.tabInto();

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should let Tab leave the board from its one tab stop', async () => {
    openAChessGame();
    await chessGame.tabInto();

    await chessGame.tabOut();

    expect(await chessGame.holdsFocus()).toBe(false);
  });

  test('should keep the square that has the focus when an arrow key presses against the board’s edge', async () => {
    openAChessGame();
    await chessGame.tabInto();
    await chessGame.stepToTheEdge('ArrowLeft');
    const heard = chessGame.focusesHeard();

    await chessGame.step('ArrowLeft');

    expect(heard).toEqual([]);
  });

  test('should move the reader’s place to the next square with an arrow key', async () => {
    openAChessGame();
    await chessGame.tabInto();

    await chessGame.step('ArrowDown');

    expect(await chessGame.square('f2')).toHaveFocus();
  });

  test('should step from a square pressed and slid off before letting go', async () => {
    openAChessGame();
    await chessGame.pressAndSlideOff('c7');

    await chessGame.step('ArrowRight');

    expect(await chessGame.square('c8')).toHaveFocus();
  });

  test('should leave Alt with an arrow key to the browser', async () => {
    openAChessGame();
    await chessGame.tabInto();

    await chessGame.stepHolding('Alt', 'ArrowRight');

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should leave Control with an arrow key to the browser', async () => {
    openAChessGame();
    await chessGame.tabInto();

    await chessGame.stepHolding('Control', 'ArrowRight');

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should leave Meta with an arrow key to the browser', async () => {
    openAChessGame();
    await chessGame.tabInto();

    await chessGame.stepHolding('Meta', 'ArrowLeft');

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should describe its keys', async () => {
    openAChessGame();

    expect(await chessGame.found()).toHaveAccessibleDescription();
  });

  test('should name a pressed piece as picked up', async () => {
    openAChessGame();

    await chessGame.press('e2');

    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn, picked up');
  });

  test('should move a picked piece to the empty square pressed next', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect([await chessGame.nameOf('e4'), await chessGame.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should take the other side’s piece when a picked piece is put on it', async () => {
    openAChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');
    await chessGame.press('d7');
    await chessGame.press('d5');
    await chessGame.press('e4');

    await chessGame.press('d5');

    expect(await chessGame.nameOf('d5')).toBe('d5, white pawn');
  });

  test('should ask what a pawn becomes when it reaches the last row', async () => {
    openAChessGame();

    await chessGame.bringAPawnToTheLastRow();

    expect(chessGame.promotionOffers()).toEqual(['Queen', 'Rook', 'Bishop', 'Knight']);
  });

  test('should stand the piece the player chose on the last row', async () => {
    openAChessGame();
    await chessGame.bringAPawnToTheLastRow();

    await chessGame.become('Knight');

    expect(await chessGame.nameOf('b8')).toBe('b8, white knight');
  });

  test('should close the choice once a piece is chosen', async () => {
    openAChessGame();
    await chessGame.bringAPawnToTheLastRow();

    await chessGame.become('Queen');

    expect(chessGame.promotionIfAny()).not.toBeInTheDocument();
  });

  test('should say the move and what the pawn became', async () => {
    openAChessGame();
    await chessGame.bringAPawnToTheLastRow();

    await chessGame.become('Queen');

    expect(await chessGame.nameOf('b8')).toBe('b8, white queen');
    expect(await chessGame.heard()).toBe('White pawn, b7 to b8, becoming a queen. Black to move');
  });

  test('should put the player back on the pawn when they take the move back', async () => {
    openAChessGame();
    await chessGame.bringAPawnToTheLastRow();

    await chessGame.takeTheMoveBack();

    await waitFor(async () => expect(await chessGame.square('b7')).toHaveFocus());
    expect(await chessGame.nameOf('b7')).toBe('b7, white pawn');
  });

  test('should take a pawn in passing off the board', async () => {
    openAChessGame();
    await chessGame.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5');

    await chessGame.pressInTurn('e5', 'd6');

    expect(await chessGame.nameOf('d6')).toBe('d6, white pawn');
    expect(await chessGame.nameOf('d5')).toBe('d5, empty');
  });

  test('should turn away taking in passing one move later', async () => {
    openAChessGame();
    await chessGame.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'h2', 'h3', 'h7', 'h6');

    await chessGame.pressInTurn('e5', 'd6');

    expect(await chessGame.nameOf('d6')).toBe('d6, empty');
    expect(await chessGame.resultSaid('That move was turned away. A pawn moves forward one square, or two '
      + 'from its starting square, when the way is empty. It takes one square forward on a diagonal.')).toBeVisible();
  });

  test('should move the rook with the king when a player castles', async () => {
    openAChessGame();
    await chessGame.makeRoomToCastle();

    await chessGame.pressInTurn('e1', 'g1');

    expect(await chessGame.nameOf('g1')).toBe('g1, white king');
    expect(await chessGame.nameOf('f1')).toBe('f1, white rook');
  });

  test('should say what castling needs to a player whose king has moved', async () => {
    openAChessGame();
    await chessGame.makeRoomToCastle();
    await chessGame.pressInTurn('e1', 'e2', 'a7', 'a6', 'e2', 'e1', 'a6', 'a5');

    await chessGame.pressInTurn('e1', 'g1');

    expect(await chessGame.nameOf('e1')).toBe('e1, white king, picked up');
    expect(await chessGame.resultSaid('That move was turned away. To castle, the king and that rook '
      + 'must not have moved, the squares between them must be empty, and the king must not be in check '
      + 'or cross an attacked square.')).toBeVisible();
  });

  test('should not offer castling across an attacked square', async () => {
    openAChessGame();
    await chessGame.pressInTurn(
      'g2', 'g3', 'b7', 'b6', 'f1', 'h3', 'c8', 'a6', 'g1', 'f3', 'h7', 'h6', 'e2', 'e4', 'g7', 'g6'
    );

    await chessGame.press('e1');

    expect(await chessGame.nameOf('g1')).toBe('g1, empty');
  });

  test('should say that Black is in check, on the page and on the king’s square', async () => {
    openAChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');
    await chessGame.press('f7');
    await chessGame.press('f6');
    await chessGame.press('d1');

    await chessGame.press('h5');

    expect(await chessGame.resultSaid('Check. Black to move')).toBeVisible();
    expect(await chessGame.nameOf('e8')).toBe('e8, black king, in check');
  });

  test('should offer only a new game and the dashboard after a checkmate', async () => {
    openAChessGame();
    await chessGame.press('f2');
    await chessGame.press('f3');
    await chessGame.press('e7');
    await chessGame.press('e5');
    await chessGame.press('g2');
    await chessGame.press('g4');
    await chessGame.press('d8');

    await chessGame.press('h4');

    expect(await chessGame.resultSaid('Checkmate. Black wins.')).toBeVisible();
    expect(await chessGame.menuOffers()).toEqual(['Play again', 'Back to the dashboard']);
  });

  test('should say that a draw can be claimed the third time a position comes up', async () => {
    openAChessGame();

    await chessGame.bringThePositionUpThreeTimes();

    expect(chessGame.claimIfAny()).toHaveTextContent(
      'This position has come up three times. Either player can claim a draw from the Game menu.'
    );
    expect(await chessGame.menuOffers()).toEqual([
      'Claim a draw', 'Agree a draw', 'White resigns', 'Back to the dashboard'
    ]);
  });

  test('should end in a draw when a player claims one, and take no more moves', async () => {
    openAChessGame();
    await chessGame.bringThePositionUpThreeTimes();

    await chessGame.chooseFromTheMenu('Claim a draw');

    expect(await chessGame.resultSaid('The same position came up three times, and a draw was claimed.')).toBeVisible();
    expect(chessGame.claimIfAny()).not.toBeInTheDocument();
    await chessGame.press('e2');
    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should stop offering the claim once the players play on to a new position', async () => {
    openAChessGame();
    await chessGame.bringThePositionUpThreeTimes();

    await chessGame.pressInTurn('e2', 'e4');

    expect(chessGame.claimIfAny()).not.toBeInTheDocument();
    expect(await chessGame.menuOffers()).toEqual(['Agree a draw', 'Black resigns', 'Back to the dashboard']);
  });

  test('should say why a press was turned away in the claim’s place until a piece is picked up', async () => {
    openAChessGame();
    await chessGame.bringThePositionUpThreeTimes();

    await chessGame.press('e7');

    expect(chessGame.reasonIfAny()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
    expect(chessGame.claimIfAny()).not.toBeInTheDocument();
    await chessGame.press('e2');
    expect(chessGame.claimIfAny()).toBeVisible();
  });

  test('should let go of a picked piece with Escape', async () => {
    openAChessGame();
    await chessGame.press('e2');

    await chessGame.escape();

    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should pick up and put down with Enter', async () => {
    openAChessGame();
    await chessGame.tabInto();
    await chessGame.enter();
    await chessGame.step('ArrowRight');
    await chessGame.step('ArrowRight');

    await chessGame.enter();

    expect([await chessGame.nameOf('e4'), await chessGame.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should make a pressed square the board’s tab stop', async () => {
    openAChessGame();
    await chessGame.press('c7');

    await chessGame.tabOut();
    await chessGame.tabBack();

    expect(await chessGame.square('c7')).toHaveFocus();
  });

  test('should offer a draw and White’s resigning on White’s move', async () => {
    openAChessGame();

    expect(await chessGame.menuOffers()).toEqual(['Agree a draw', 'White resigns', 'Back to the dashboard']);
  });

  test('should say why a press on the other side’s piece was turned away', async () => {
    openAChessGame();

    await chessGame.press('e7');

    expect(chessGame.reasonIfAny()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
  });

  test('should tell a screen reader why a press was turned away', async () => {
    openAChessGame();

    await chessGame.press('e7');

    expect(await chessGame.heard()).toBe('Black pawn, e7. That piece is Black’s, and it is White’s move.');
  });

  test('should give no reason until a press is turned away', async () => {
    openAChessGame();

    await chessGame.press('e2');

    expect(chessGame.reasonIfAny()).not.toBeInTheDocument();
  });

  test('should clear the reason with Escape', async () => {
    openAChessGame();
    await chessGame.press('e7');

    await chessGame.escape();

    expect(chessGame.reasonIfAny()).not.toBeInTheDocument();
  });

  test('should say why a press was turned away once the game has ended', async () => {
    openAChessGame();
    await chessGame.chooseFromTheMenu('Agree a draw');

    await chessGame.press('e2');

    expect(chessGame.reasonIfAny()).toHaveTextContent('The game is over, so no piece can move.');
  });

  test('should offer Black’s resigning on Black’s move', async () => {
    openAChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');

    expect(await chessGame.menuOffers()).toEqual(['Agree a draw', 'Black resigns', 'Back to the dashboard']);
  });

  test('should say who resigned and who wins', async () => {
    openAChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');

    await chessGame.chooseFromTheMenu('Black resigns');

    expect(await chessGame.resultSaid('Black resigned. White wins.')).toBeVisible();
  });

  test('should say that the players agreed a draw', async () => {
    openAChessGame();

    await chessGame.chooseFromTheMenu('Agree a draw');

    expect(await chessGame.resultSaid('The players agreed a draw.')).toBeVisible();
  });

  test('should tell a screen reader the result alone', async () => {
    openAChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');

    await chessGame.chooseFromTheMenu('Black resigns');

    expect(await chessGame.heard()).toBe('Black resigned. White wins.');
  });

  test('should mark neither side to move once the game has ended', async () => {
    openAChessGame();

    await chessGame.chooseFromTheMenu('White resigns');

    expect(await chessGame.sidesMarkedToMove()).toEqual([]);
  });

  test('should pick nothing up once the game has ended', async () => {
    openAChessGame();
    await chessGame.chooseFromTheMenu('White resigns');

    await chessGame.press('e2');

    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say that a square does nothing once the game has ended', async () => {
    openAChessGame();

    await chessGame.chooseFromTheMenu('White resigns');

    expect(await chessGame.square('e2')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should not say that a square does nothing while the game is on', async () => {
    openAChessGame();

    expect(await chessGame.square('e2')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should still step between squares once the game has ended', async () => {
    openAChessGame();
    await chessGame.chooseFromTheMenu('White resigns');
    await chessGame.press('e2');

    await chessGame.step('ArrowRight');

    expect(await chessGame.square('e3')).toHaveFocus();
  });

  test('should offer neither a draw nor resigning once the game has ended', async () => {
    openAChessGame();

    await chessGame.chooseFromTheMenu('Agree a draw');

    expect(await chessGame.menuOffers()).toEqual(['Play again', 'Back to the dashboard']);
  });

  test('should keep the tab stop on the square the reader moved to', async () => {
    openAChessGame();
    await chessGame.tabInto();
    await chessGame.step('ArrowRight');

    await chessGame.tabBack();
    await chessGame.tabInto();

    expect(await chessGame.square('e3')).toHaveFocus();
  });
});
