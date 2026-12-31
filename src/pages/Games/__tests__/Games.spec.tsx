import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {site} from '@pages/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {movesCard} from '../Chess/ChessGame/MovesCard/__test_support/movesCard';
import {chessNote} from '../Chess/ChessGame/ChessNote/__test_support/chessNote';
import {chessSides} from '../Chess/ChessGame/ChessSides/__test_support/chessSides';
import {chessClub} from '../Chess/ChessClub/__test_support/chessClub';
import {moveList} from '../Chess/ChessGame/MovesCard/MoveList/__test_support/moveList';
import {promotionChoice} from '../Chess/ChessGame/PromotionChoice/__test_support/promotionChoice';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {openChessGame} from '../Chess/__test_support/openChessGame';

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

    expect(await chessClub.heading()).toBeInTheDocument();
  });

  test('the chess club is named by its heading', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await chessClub.found()).toContainElement(await chessClub.heading());
  });

  test('the game names its two sides, White first and Black after', async () => {
    openChessGame();

    expect(await chessSides.inOrder()).toEqual(['White', 'Black']);
  });

  test('should say White is to move when a game starts', async () => {
    openChessGame();

    expect(await movesCard.turnSaid()).toBe('White to move');
  });

  test('should say Black is to move once White has moved', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await movesCard.turnSaid()).toBe('Black to move');
  });

  test('should mark White as the side to move when a game starts', async () => {
    openChessGame();

    expect(await chessSides.markedToMove()).toEqual(['White']);
  });

  test('should mark Black as the side to move once White has moved', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessSides.markedToMove()).toEqual(['Black']);
  });

  test('should read Black’s name before the words that it is to move', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessSides.read()).toEqual(['White', 'Black to move']);
  });

  test('should tell a screen reader the move and then the turn', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await chessGame.heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should tell a screen reader whose move it is before the first move', async () => {
    openChessGame();

    expect(await chessGame.heard()).toBe('White to move');
  });

  test('should tell a screen reader which piece was picked up, and that it was let go', async () => {
    openChessGame();

    await chessGame.press('e2');
    expect(await chessGame.heard()).toBe('White pawn, e2, picked up');
    await chessGame.escape();

    expect(await chessGame.heard()).toBe('White pawn, e2, let go');
  });

  test('the games page sets a game of chess for two players at one screen', async () => {
    openChessGame();

    expect(await chessGame.gameFound()).toContainElement(await chessGame.found());
  });
});

describe('the moves of the game', () => {
  test('should be none before the first move', async () => {
    openChessGame();

    expect(await moveList.heard()).toEqual([]);
  });

  test('should be read to a screen reader in words, White’s and then Black’s', async () => {
    openChessGame();
    await chessGame.press('g1');
    await chessGame.press('f3');
    await chessGame.press('e7');

    await chessGame.press('e5');

    expect(await moveList.heard()).toEqual([['1.', 'knight to f3, Nf3', 'pawn to e5, e5']]);
  });

  test('should be written in chess notation', async () => {
    openChessGame();

    await chessGame.pressInTurn('g1', 'f3', 'e7', 'e5', 'f3', 'e5');

    expect(await moveList.wordsOf('Nf3')).toBeVisible();
    expect(await moveList.wordsOf('e5')).toBeVisible();
    expect(await moveList.wordsOf('Nxe5')).toBeVisible();
  });

  test('should leave Black’s place empty until Black has moved', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await moveList.heard()).toEqual([['1.', 'pawn to e4, e4']]);
  });

  test('should tell a screen reader the move shown is the current step while the game goes on', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect(await moveList.named('pawn to e4, e4')).toHaveAttribute('aria-current', 'step');
  });
});

describe('the moves from the keyboard', () => {
  const afterThreeMoves = async (): Promise<void> => {
    openChessGame();
    await chessGame.pressInTurn('e2', 'e4', 'e7', 'e5', 'g1', 'f3');
    await moveList.tabInto();
  };

  test('should take Tab to the newest move', async () => {
    await afterThreeMoves();

    expect(await moveList.named('knight to f3, Nf3')).toHaveFocus();
  });

  test('should go to the move before with the left arrow', async () => {
    await afterThreeMoves();

    await moveList.key('ArrowLeft');

    expect(await moveList.named('pawn to e5, e5')).toHaveFocus();
  });

  test('should go to the move after with the right arrow', async () => {
    await afterThreeMoves();
    await moveList.key('Home');

    await moveList.key('ArrowRight');

    expect(await moveList.named('pawn to e5, e5')).toHaveFocus();
  });

  test('should go to the same side’s move before with the up arrow', async () => {
    await afterThreeMoves();

    await moveList.key('ArrowUp');

    expect(await moveList.named('pawn to e4, e4')).toHaveFocus();
  });

  test('should go to the same side’s move after with the down arrow', async () => {
    await afterThreeMoves();
    await moveList.key('Home');

    await moveList.key('ArrowDown');

    expect(await moveList.named('knight to f3, Nf3')).toHaveFocus();
  });

  test('should go to the first move with Home', async () => {
    await afterThreeMoves();

    await moveList.key('Home');

    expect(await moveList.named('pawn to e4, e4')).toHaveFocus();
  });

  test('should go to the newest move with End', async () => {
    await afterThreeMoves();
    await moveList.key('Home');

    await moveList.key('End');

    expect(await moveList.named('knight to f3, Nf3')).toHaveFocus();
  });

  test('should take Tab out of the list from a move the arrows reached', async () => {
    await afterThreeMoves();
    await moveList.key('Home');

    await chessGame.tabOut();

    expect(await moveList.hasFocus()).toBe(false);
  });

  test('should take Tab back to the move the arrows reached', async () => {
    await afterThreeMoves();
    await moveList.key('Home');
    await chessGame.tabBack();

    await chessGame.tabOut();

    expect(await moveList.named('pawn to e4, e4')).toHaveFocus();
  });

  test('should take Tab to the newest move again once another is played', async () => {
    await afterThreeMoves();
    await moveList.key('Home');
    await chessGame.press('d7');
    await chessGame.press('d6');

    await moveList.tabInto();

    expect(await moveList.named('pawn to d6, d6')).toHaveFocus();
  });

  test('should stay on a move with no move after it on the same side', async () => {
    await afterThreeMoves();
    await moveList.key('ArrowLeft');

    await moveList.key('ArrowDown');

    expect(await moveList.named('pawn to e5, e5')).toHaveFocus();
  });

  test('should leave the focus on the board when a move is made after an arrow key in the moves', async () => {
    await afterThreeMoves();
    await moveList.key('ArrowLeft');

    await chessGame.pressInTurn('b8', 'c6');

    expect(await chessGame.square('c6')).toHaveFocus();
  });
});

describe('a move in words', () => {
  const inWords = 'Knight to King’s Bishop three';

  const opensAfterKnightMove = async (): Promise<void> => {
    openChessGame();
    await chessGame.pressInTurn('g1', 'f3');
  };

  test('should stay hidden until a player asks', async () => {
    await opensAfterKnightMove();

    expect(await moveList.wordsOf(inWords)).not.toBeVisible();
  });

  test('should show while the mouse rests on the move', async () => {
    await opensAfterKnightMove();

    await moveList.pointAt('knight to f3, Nf3');

    const words = await moveList.wordsOf(inWords);
    await waitFor(() => expect(words).toBeVisible());
  });

  test('should hide once the mouse leaves the move', async () => {
    await opensAfterKnightMove();
    await moveList.pointAt('knight to f3, Nf3');
    const words = await moveList.wordsOf(inWords);
    await waitFor(() => expect(words).toBeVisible());

    await moveList.pointAwayFrom('knight to f3, Nf3');

    expect(words).not.toBeVisible();
  });

  test('should show when the keyboard reaches the move', async () => {
    await opensAfterKnightMove();

    await moveList.tabInto();

    expect(await moveList.wordsOf(inWords)).toBeVisible();
  });

  test('should show when the move is pressed', async () => {
    await opensAfterKnightMove();

    await moveList.press('knight to f3, Nf3');

    expect(await moveList.wordsOf(inWords)).toBeVisible();
  });
});

describe('the chess board', () => {
  test('should name each of its sixty-four squares, a to h down and 1 to 8 across, with what stands on it', async () => {
    openChessGame();

    const names = await chessGame.squareNames();

    expect([names.length, names[0], names[1], names[2], names[8], names[63]])
      .toEqual([64, 'a1, white rook', 'a2, white pawn', 'a3, empty', 'b1, white knight', 'h8, black rook']);
  });

  test('should take Tab to its one tab stop, on e2', async () => {
    openChessGame();

    await chessGame.tabInto();

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should let Tab leave the board from its one tab stop', async () => {
    openChessGame();
    await chessGame.tabInto();

    await chessGame.tabOut();

    expect(await chessGame.holdsFocus()).toBe(false);
  });

  test('should keep the square that has the focus when an arrow key presses against the board’s edge', async () => {
    openChessGame();
    await chessGame.tabInto();
    await chessGame.stepToEdge('ArrowLeft');
    const heard = chessGame.focusesHeard();

    await chessGame.step('ArrowLeft');

    expect(heard).toEqual([]);
  });

  test('should move the reader’s place to the next square with an arrow key', async () => {
    openChessGame();
    await chessGame.tabInto();

    await chessGame.step('ArrowDown');

    expect(await chessGame.square('f2')).toHaveFocus();
  });

  test('should step from a square pressed and slid off before letting go', async () => {
    openChessGame();
    await chessGame.pressAndSlideOff('c7');

    await chessGame.step('ArrowRight');

    expect(await chessGame.square('c8')).toHaveFocus();
  });

  test('should leave Alt with an arrow key to the browser', async () => {
    openChessGame();
    await chessGame.tabInto();

    await chessGame.stepHolding('Alt', 'ArrowRight');

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should leave Control with an arrow key to the browser', async () => {
    openChessGame();
    await chessGame.tabInto();

    await chessGame.stepHolding('Control', 'ArrowRight');

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should leave Meta with an arrow key to the browser', async () => {
    openChessGame();
    await chessGame.tabInto();

    await chessGame.stepHolding('Meta', 'ArrowLeft');

    expect(await chessGame.square('e2')).toHaveFocus();
  });

  test('should describe its keys', async () => {
    openChessGame();

    expect(await chessGame.found()).toHaveAccessibleDescription();
  });

  test('should name a pressed piece as picked up', async () => {
    openChessGame();

    await chessGame.press('e2');

    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn, picked up');
  });

  test('should move a picked piece to the empty square pressed next', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.press('e4');

    expect([await chessGame.nameOf('e4'), await chessGame.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should take the other side’s piece when a picked piece is put on it', async () => {
    openChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');
    await chessGame.press('d7');
    await chessGame.press('d5');
    await chessGame.press('e4');

    await chessGame.press('d5');

    expect(await chessGame.nameOf('d5')).toBe('d5, white pawn');
  });

  test('should ask what a pawn becomes when it reaches the last row', async () => {
    openChessGame();

    await chessGame.bringPawnToLastRow();

    expect(promotionChoice.offers()).toEqual(['Queen', 'Rook', 'Bishop', 'Knight']);
  });

  test('should stand the piece the player chose on the last row', async () => {
    openChessGame();
    await chessGame.bringPawnToLastRow();

    await promotionChoice.become('Knight');

    expect(await chessGame.nameOf('b8')).toBe('b8, white knight');
  });

  test('should close the choice once a piece is chosen', async () => {
    openChessGame();
    await chessGame.bringPawnToLastRow();

    await promotionChoice.become('Queen');

    expect(promotionChoice.ifAny()).not.toBeInTheDocument();
  });

  test('should say the move and what the pawn became', async () => {
    openChessGame();
    await chessGame.bringPawnToLastRow();

    await promotionChoice.become('Queen');

    expect(await chessGame.nameOf('b8')).toBe('b8, white queen');
    expect(await chessGame.heard()).toBe('White pawn, b7 to b8, becoming a queen. Black to move');
  });

  test('should put the player back on the pawn when they take the move back', async () => {
    openChessGame();
    await chessGame.bringPawnToLastRow();

    await promotionChoice.takeMoveBack();

    await waitFor(async () => expect(await chessGame.square('b7')).toHaveFocus());
    expect(await chessGame.nameOf('b7')).toBe('b7, white pawn');
  });

  test('should take a pawn in passing off the board', async () => {
    openChessGame();
    await chessGame.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5');

    await chessGame.pressInTurn('e5', 'd6');

    expect(await chessGame.nameOf('d6')).toBe('d6, white pawn');
    expect(await chessGame.nameOf('d5')).toBe('d5, empty');
  });

  test('should turn away taking in passing one move later', async () => {
    openChessGame();
    await chessGame.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'h2', 'h3', 'h7', 'h6');

    await chessGame.pressInTurn('e5', 'd6');

    expect(await chessGame.nameOf('d6')).toBe('d6, empty');
    expect(await chessGame.resultSaid('That move was turned away. A pawn moves forward one square, or two '
      + 'from its starting square, when the way is empty. It takes one square forward on a diagonal.')).toBeVisible();
  });

  test('should move the rook with the king when a player castles', async () => {
    openChessGame();
    await chessGame.makeRoomToCastle();

    await chessGame.pressInTurn('e1', 'g1');

    expect(await chessGame.nameOf('g1')).toBe('g1, white king');
    expect(await chessGame.nameOf('f1')).toBe('f1, white rook');
  });

  test('should say what castling needs to a player whose king has moved', async () => {
    openChessGame();
    await chessGame.makeRoomToCastle();
    await chessGame.pressInTurn('e1', 'e2', 'a7', 'a6', 'e2', 'e1', 'a6', 'a5');

    await chessGame.pressInTurn('e1', 'g1');

    expect(await chessGame.nameOf('e1')).toBe('e1, white king, picked up');
    expect(await chessGame.resultSaid('That move was turned away. To castle, the king and that rook '
      + 'must not have moved, the squares between them must be empty, and the king must not be in check '
      + 'or cross an attacked square.')).toBeVisible();
  });

  test('should not offer castling across an attacked square', async () => {
    openChessGame();
    await chessGame.pressInTurn(
      'g2', 'g3', 'b7', 'b6', 'f1', 'h3', 'c8', 'a6', 'g1', 'f3', 'h7', 'h6', 'e2', 'e4', 'g7', 'g6'
    );

    await chessGame.press('e1');

    expect(await chessGame.nameOf('g1')).toBe('g1, empty');
  });

  test('should say that Black is in check, on the page and on the king’s square', async () => {
    openChessGame();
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
    openChessGame();
    await chessGame.press('f2');
    await chessGame.press('f3');
    await chessGame.press('e7');
    await chessGame.press('e5');
    await chessGame.press('g2');
    await chessGame.press('g4');
    await chessGame.press('d8');

    await chessGame.press('h4');

    expect(await chessGame.resultSaid('Checkmate. Black wins.')).toBeVisible();
    expect(await gameMenu.offers()).toEqual(['Play again', 'Back to the dashboard']);
  });

  test('should say that a draw can be claimed the third time a position comes up', async () => {
    openChessGame();

    await chessGame.bringPositionUpThreeTimes();

    expect(chessNote.drawClaimIfAny()).toHaveTextContent(
      'This position has come up three times. Either player can claim a draw from the Game menu.'
    );
    expect(await gameMenu.offers()).toEqual([
      'Claim a draw', 'Agree a draw', 'White resigns', 'Back to the dashboard'
    ]);
  });

  test('should end in a draw when a player claims one, and take no more moves', async () => {
    openChessGame();
    await chessGame.bringPositionUpThreeTimes();

    await gameMenu.choose('Claim a draw');

    expect(await chessGame.resultSaid('The same position came up three times, and a draw was claimed.')).toBeVisible();
    expect(chessNote.drawClaimIfAny()).not.toBeInTheDocument();
    await chessGame.press('e2');
    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should stop offering the claim once the players play on to a new position', async () => {
    openChessGame();
    await chessGame.bringPositionUpThreeTimes();

    await chessGame.pressInTurn('e2', 'e4');

    expect(chessNote.drawClaimIfAny()).not.toBeInTheDocument();
    expect(await gameMenu.offers()).toEqual(['Agree a draw', 'Black resigns', 'Back to the dashboard']);
  });

  test('should say why a press was turned away in the claim’s place until a piece is picked up', async () => {
    openChessGame();
    await chessGame.bringPositionUpThreeTimes();

    await chessGame.press('e7');

    expect(chessNote.refusalIfAny()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
    expect(chessNote.drawClaimIfAny()).not.toBeInTheDocument();
    await chessGame.press('e2');
    expect(chessNote.drawClaimIfAny()).toBeVisible();
  });

  test('should let go of a picked piece with Escape', async () => {
    openChessGame();
    await chessGame.press('e2');

    await chessGame.escape();

    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should pick up and put down with Enter', async () => {
    openChessGame();
    await chessGame.tabInto();
    await chessGame.enter();
    await chessGame.step('ArrowRight');
    await chessGame.step('ArrowRight');

    await chessGame.enter();

    expect([await chessGame.nameOf('e4'), await chessGame.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should make a pressed square the board’s tab stop', async () => {
    openChessGame();
    await chessGame.press('c7');

    await chessGame.tabOut();
    await chessGame.tabBack();

    expect(await chessGame.square('c7')).toHaveFocus();
  });

  test('should offer a draw and White’s resigning on White’s move', async () => {
    openChessGame();

    expect(await gameMenu.offers()).toEqual(['Agree a draw', 'White resigns', 'Back to the dashboard']);
  });

  test('should say why a press on the other side’s piece was turned away', async () => {
    openChessGame();

    await chessGame.press('e7');

    expect(chessNote.refusalIfAny()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
  });

  test('should tell a screen reader why a press was turned away', async () => {
    openChessGame();

    await chessGame.press('e7');

    expect(await chessGame.heard()).toBe('Black pawn, e7. That piece is Black’s, and it is White’s move.');
  });

  test('should give no reason until a press is turned away', async () => {
    openChessGame();

    await chessGame.press('e2');

    expect(chessNote.refusalIfAny()).not.toBeInTheDocument();
  });

  test('should clear the reason with Escape', async () => {
    openChessGame();
    await chessGame.press('e7');

    await chessGame.escape();

    expect(chessNote.refusalIfAny()).not.toBeInTheDocument();
  });

  test('should say why a press was turned away once the game has ended', async () => {
    openChessGame();
    await gameMenu.choose('Agree a draw');

    await chessGame.press('e2');

    expect(chessNote.refusalIfAny()).toHaveTextContent('The game is over, so no piece can move.');
  });

  test('should offer Black’s resigning on Black’s move', async () => {
    openChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');

    expect(await gameMenu.offers()).toEqual(['Agree a draw', 'Black resigns', 'Back to the dashboard']);
  });

  test('should say who resigned and who wins', async () => {
    openChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');

    await gameMenu.choose('Black resigns');

    expect(await chessGame.resultSaid('Black resigned. White wins.')).toBeVisible();
  });

  test('should say that the players agreed a draw', async () => {
    openChessGame();

    await gameMenu.choose('Agree a draw');

    expect(await chessGame.resultSaid('The players agreed a draw.')).toBeVisible();
  });

  test('should tell a screen reader the result alone', async () => {
    openChessGame();
    await chessGame.press('e2');
    await chessGame.press('e4');

    await gameMenu.choose('Black resigns');

    expect(await chessGame.heard()).toBe('Black resigned. White wins.');
  });

  test('should mark neither side to move once the game has ended', async () => {
    openChessGame();

    await gameMenu.choose('White resigns');

    expect(await chessSides.markedToMove()).toEqual([]);
  });

  test('should pick nothing up once the game has ended', async () => {
    openChessGame();
    await gameMenu.choose('White resigns');

    await chessGame.press('e2');

    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say that a square does nothing once the game has ended', async () => {
    openChessGame();

    await gameMenu.choose('White resigns');

    expect(await chessGame.square('e2')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should not say that a square does nothing while the game is on', async () => {
    openChessGame();

    expect(await chessGame.square('e2')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should still step between squares once the game has ended', async () => {
    openChessGame();
    await gameMenu.choose('White resigns');
    await chessGame.press('e2');

    await chessGame.step('ArrowRight');

    expect(await chessGame.square('e3')).toHaveFocus();
  });

  test('should offer neither a draw nor resigning once the game has ended', async () => {
    openChessGame();

    await gameMenu.choose('Agree a draw');

    expect(await gameMenu.offers()).toEqual(['Play again', 'Back to the dashboard']);
  });

  test('should keep the tab stop on the square the reader moved to', async () => {
    openChessGame();
    await chessGame.tabInto();
    await chessGame.step('ArrowRight');

    await chessGame.tabBack();
    await chessGame.tabInto();

    expect(await chessGame.square('e3')).toHaveFocus();
  });
});
