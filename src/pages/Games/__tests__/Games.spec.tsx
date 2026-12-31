import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {timeLengths} from '@components/dates';
import type {PageTime} from '@page/pageTime';
import {site} from '@pages/__test_support';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {movesCard} from '../Chess/ChessGame/MovesCard/__test_support/movesCard';
import {chessNote} from '../Chess/ChessGame/ChessNote/__test_support/chessNote';
import {chessSides} from '../Chess/ChessGame/ChessSides/__test_support/chessSides';
import {chessClub} from '../Chess/ChessClub/__test_support/chessClub';
import {moveList} from '../Chess/ChessGame/MovesCard/MoveList/__test_support/moveList';
import {promotionChoice} from '../Chess/ChessGame/PromotionChoice/__test_support/promotionChoice';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {openChessGame} from '../Chess/__test_support/openChessGame';
import {playersTime} from '../Chess/__test_support/playersTime';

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
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await movesCard.turnSaid()).toBe('Black to move');
  });

  test('should mark White as the side to move when a game starts', async () => {
    openChessGame();

    expect(await chessSides.markedToMove()).toEqual(['White']);
  });

  test('should mark Black as the side to move once White has moved', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessSides.markedToMove()).toEqual(['Black']);
  });

  test('should read Black’s name before the words that it is to move', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessSides.read()).toEqual(['White', 'Black to move']);
  });

  test('should tell a screen reader the move and then the turn', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await chessGame.heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should tell a screen reader whose move it is before the first move', async () => {
    openChessGame();

    expect(await chessGame.heard()).toBe('White to move');
  });

  test('should tell a screen reader which piece was picked up, and that it was let go', async () => {
    openChessGame();

    await chessBoard.press('e2');
    expect(await chessGame.heard()).toBe('White pawn, e2, picked up');
    await chessBoard.escape();

    expect(await chessGame.heard()).toBe('White pawn, e2, let go');
  });

  test('the games page sets a game of chess for two players at one screen', async () => {
    openChessGame();

    expect(await chessGame.found()).toContainElement(await chessBoard.found());
  });
});

describe('the moves of the game', () => {
  test('should be none before the first move', async () => {
    openChessGame();

    expect(await moveList.heard()).toEqual([]);
  });

  test('should be read to a screen reader in words, White’s and then Black’s', async () => {
    openChessGame();
    await chessBoard.press('g1');
    await chessBoard.press('f3');
    await chessBoard.press('e7');

    await chessBoard.press('e5');

    expect(await moveList.heard()).toEqual([['1.', 'knight to f3, Nf3', 'pawn to e5, e5']]);
  });

  test('should be written in chess notation', async () => {
    openChessGame();

    await chessBoard.pressInTurn('g1', 'f3', 'e7', 'e5', 'f3', 'e5');

    expect(await moveList.wordsOf('Nf3')).toBeVisible();
    expect(await moveList.wordsOf('e5')).toBeVisible();
    expect(await moveList.wordsOf('Nxe5')).toBeVisible();
  });

  test('should leave Black’s place empty until Black has moved', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await moveList.heard()).toEqual([['1.', 'pawn to e4, e4']]);
  });

  test('should tell a screen reader the move shown is the current step while the game goes on', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect(await moveList.named('pawn to e4, e4')).toHaveAttribute('aria-current', 'step');
  });
});

describe('the moves from the keyboard', () => {
  const afterThreeMoves = async (): Promise<void> => {
    openChessGame();
    await chessBoard.pressInTurn('e2', 'e4', 'e7', 'e5', 'g1', 'f3');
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

    await chessBoard.tabOut();

    expect(await moveList.hasFocus()).toBe(false);
  });

  test('should take Tab back to the move the arrows reached', async () => {
    await afterThreeMoves();
    await moveList.key('Home');
    await chessBoard.tabBack();

    await chessBoard.tabOut();

    expect(await moveList.named('pawn to e4, e4')).toHaveFocus();
  });

  test('should take Tab to the newest move again once another is played', async () => {
    await afterThreeMoves();
    await moveList.key('Home');
    await chessBoard.press('d7');
    await chessBoard.press('d6');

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

    await chessBoard.pressInTurn('b8', 'c6');

    expect(await chessBoard.square('c6')).toHaveFocus();
  });
});

describe('a move in words', () => {
  const inWords = 'Knight to King’s Bishop three';

  const opensAfterKnightMove = async (time?: PageTime): Promise<void> => {
    openChessGame(undefined, time);
    await chessBoard.pressInTurn('g1', 'f3');
  };

  test('should stay hidden until a player asks', async () => {
    const {time, passes} = playersTime.stepped();
    await opensAfterKnightMove(time);

    await passes(timeLengths.millisecondsInSecond);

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

    const names = await chessBoard.squareNames();

    expect([names.length, names[0], names[1], names[2], names[8], names[63]])
      .toEqual([64, 'a1, white rook', 'a2, white pawn', 'a3, empty', 'b1, white knight', 'h8, black rook']);
  });

  test('should take Tab to its one tab stop, on e2', async () => {
    openChessGame();

    await chessBoard.tabInto();

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should let Tab leave the board from its one tab stop', async () => {
    openChessGame();
    await chessBoard.tabInto();

    await chessBoard.tabOut();

    expect(await chessBoard.holdsFocus()).toBe(false);
  });

  test('should keep the square that has the focus when an arrow key presses against the board’s edge', async () => {
    openChessGame();
    await chessBoard.tabInto();
    await chessBoard.stepToEdge('ArrowLeft');
    const heard = chessBoard.focusesHeard();

    await chessBoard.step('ArrowLeft');

    expect(heard).toEqual([]);
  });

  test('should move the reader’s place to the next square with an arrow key', async () => {
    openChessGame();
    await chessBoard.tabInto();

    await chessBoard.step('ArrowDown');

    expect(await chessBoard.square('f2')).toHaveFocus();
  });

  test('should step from a square pressed and slid off before letting go', async () => {
    openChessGame();
    await chessBoard.pressAndSlideOff('c7');

    await chessBoard.step('ArrowRight');

    expect(await chessBoard.square('c8')).toHaveFocus();
  });

  test('should leave Alt with an arrow key to the browser', async () => {
    openChessGame();
    await chessBoard.tabInto();

    await chessBoard.stepHolding('Alt', 'ArrowRight');

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should leave Control with an arrow key to the browser', async () => {
    openChessGame();
    await chessBoard.tabInto();

    await chessBoard.stepHolding('Control', 'ArrowRight');

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should leave Meta with an arrow key to the browser', async () => {
    openChessGame();
    await chessBoard.tabInto();

    await chessBoard.stepHolding('Meta', 'ArrowLeft');

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should describe its keys', async () => {
    openChessGame();

    expect(await chessBoard.found()).toHaveAccessibleDescription();
  });

  test('should name a pressed piece as picked up', async () => {
    openChessGame();

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn, picked up');
  });

  test('should move a picked piece to the empty square pressed next', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.press('e4');

    expect([await chessBoard.nameOf('e4'), await chessBoard.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should take the other side’s piece when a picked piece is put on it', async () => {
    openChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.press('d7');
    await chessBoard.press('d5');
    await chessBoard.press('e4');

    await chessBoard.press('d5');

    expect(await chessBoard.nameOf('d5')).toBe('d5, white pawn');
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

    expect(await chessBoard.nameOf('b8')).toBe('b8, white knight');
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

    expect(await chessBoard.nameOf('b8')).toBe('b8, white queen');
    expect(await chessGame.heard()).toBe('White pawn, b7 to b8, becoming a queen. Black to move');
  });

  test('should put the player back on the pawn when they take the move back', async () => {
    openChessGame();
    await chessGame.bringPawnToLastRow();

    await promotionChoice.takeMoveBack();

    await waitFor(async () => expect(await chessBoard.square('b7')).toHaveFocus());
    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn');
  });

  test('should take a pawn in passing off the board', async () => {
    openChessGame();
    await chessBoard.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5');

    await chessBoard.pressInTurn('e5', 'd6');

    expect(await chessBoard.nameOf('d6')).toBe('d6, white pawn');
    expect(await chessBoard.nameOf('d5')).toBe('d5, empty');
  });

  test('should turn away taking in passing one move later', async () => {
    openChessGame();
    await chessBoard.pressInTurn('e2', 'e4', 'a7', 'a6', 'e4', 'e5', 'd7', 'd5', 'h2', 'h3', 'h7', 'h6');

    await chessBoard.pressInTurn('e5', 'd6');

    expect(await chessBoard.nameOf('d6')).toBe('d6, empty');
    expect(await chessGame.said('That move was turned away. A pawn moves forward one square, or two '
      + 'from its starting square, when the way is empty. It takes one square forward on a diagonal.')).toBeVisible();
  });

  test('should move the rook with the king when a player castles', async () => {
    openChessGame();
    await chessGame.makeRoomToCastle();

    await chessBoard.pressInTurn('e1', 'g1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, white king');
    expect(await chessBoard.nameOf('f1')).toBe('f1, white rook');
  });

  test('should say what castling needs to a player whose king has moved', async () => {
    openChessGame();
    await chessGame.makeRoomToCastle();
    await chessBoard.pressInTurn('e1', 'e2', 'a7', 'a6', 'e2', 'e1', 'a6', 'a5');

    await chessBoard.pressInTurn('e1', 'g1');

    expect(await chessBoard.nameOf('e1')).toBe('e1, white king, picked up');
    expect(await chessGame.said('That move was turned away. To castle, the king and that rook '
      + 'must not have moved, the squares between them must be empty, and the king must not be in check '
      + 'or cross an attacked square.')).toBeVisible();
  });

  test('should not offer castling across an attacked square', async () => {
    openChessGame();
    await chessBoard.pressInTurn(
      'g2', 'g3', 'b7', 'b6', 'f1', 'h3', 'c8', 'a6', 'g1', 'f3', 'h7', 'h6', 'e2', 'e4', 'g7', 'g6'
    );

    await chessBoard.press('e1');

    expect(await chessBoard.nameOf('g1')).toBe('g1, empty');
  });

  test('should say that Black is in check, on the page and on the king’s square', async () => {
    openChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');
    await chessBoard.press('f7');
    await chessBoard.press('f6');
    await chessBoard.press('d1');

    await chessBoard.press('h5');

    expect(await chessGame.said('Check. Black to move')).toBeVisible();
    expect(await chessBoard.nameOf('e8')).toBe('e8, black king, in check');
  });

  test('should offer only a new game and the dashboard after a checkmate', async () => {
    openChessGame();
    await chessBoard.press('f2');
    await chessBoard.press('f3');
    await chessBoard.press('e7');
    await chessBoard.press('e5');
    await chessBoard.press('g2');
    await chessBoard.press('g4');
    await chessBoard.press('d8');

    await chessBoard.press('h4');

    expect(await chessGame.said('Checkmate. Black wins.')).toBeVisible();
    expect(await gameMenu.offers()).toEqual(['Play again', 'Back to the dashboard']);
  });

  test('should say that a draw can be claimed the third time a position comes up', async () => {
    openChessGame();

    await chessGame.bringPositionUpThreeTimes();

    expect(await chessNote.drawClaim()).toHaveTextContent(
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

    expect(await chessGame.said('The same position came up three times, and a draw was claimed.')).toBeVisible();
    expect(chessNote.drawClaimIfAny()).not.toBeInTheDocument();
    await chessBoard.press('e2');
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should stop offering the claim once the players play on to a new position', async () => {
    openChessGame();
    await chessGame.bringPositionUpThreeTimes();

    await chessBoard.pressInTurn('e2', 'e4');

    expect(await gameMenu.offers()).toEqual(['Agree a draw', 'Black resigns', 'Back to the dashboard']);
    expect(chessNote.drawClaimIfAny()).not.toBeInTheDocument();
  });

  test('should say why a press was turned away in the claim’s place until a piece is picked up', async () => {
    openChessGame();
    await chessGame.bringPositionUpThreeTimes();

    await chessBoard.press('e7');

    expect(await chessNote.refusal()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
    expect(chessNote.drawClaimIfAny()).not.toBeInTheDocument();
    await chessBoard.press('e2');
    expect(await chessNote.drawClaim()).toBeVisible();
  });

  test('should let go of a picked piece with Escape', async () => {
    openChessGame();
    await chessBoard.press('e2');

    await chessBoard.escape();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should pick up and put down with Enter', async () => {
    openChessGame();
    await chessBoard.tabInto();
    await chessBoard.enter();
    await chessBoard.step('ArrowRight');
    await chessBoard.step('ArrowRight');

    await chessBoard.enter();

    expect([await chessBoard.nameOf('e4'), await chessBoard.nameOf('e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should make a pressed square the board’s tab stop', async () => {
    openChessGame();
    await chessBoard.press('c7');

    await chessBoard.tabOut();
    await chessBoard.tabBack();

    expect(await chessBoard.square('c7')).toHaveFocus();
  });

  test('should offer a draw and White’s resigning on White’s move', async () => {
    openChessGame();

    expect(await gameMenu.offers()).toEqual(['Agree a draw', 'White resigns', 'Back to the dashboard']);
  });

  test('should say why a press on the other side’s piece was turned away', async () => {
    openChessGame();

    await chessBoard.press('e7');

    expect(await chessNote.refusal()).toHaveTextContent('That piece is Black’s, and it is White’s move.');
  });

  test('should say why a move the piece cannot make was turned away', async () => {
    openChessGame();

    await chessBoard.pressInTurn('e2', 'e5');

    expect(await chessNote.refusal()).toHaveTextContent('That move was turned away. ' +
      'A pawn moves forward one square, or two from its starting square, when the way is empty.');
  });

  test('should tell a screen reader why a press was turned away', async () => {
    openChessGame();

    await chessBoard.press('e7');

    expect(await chessGame.heard()).toBe('Black pawn, e7. That piece is Black’s, and it is White’s move.');
  });

  test('should give no reason until a press is turned away', async () => {
    openChessGame();

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn, picked up');
    expect(chessNote.refusalIfAny()).not.toBeInTheDocument();
  });

  test('should clear the reason with Escape', async () => {
    openChessGame();
    await chessBoard.press('e7');
    await chessNote.refusal();

    await chessBoard.escape();

    await waitFor(() => expect(chessNote.refusalIfAny()).not.toBeInTheDocument());
  });

  test('should say why a press was turned away once the game has ended', async () => {
    openChessGame();
    await gameMenu.choose('Agree a draw');

    await chessBoard.press('e2');

    expect(await chessNote.refusal()).toHaveTextContent('The game is over, so no piece can move.');
  });

  test('should offer Black’s resigning on Black’s move', async () => {
    openChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    expect(await gameMenu.offers()).toEqual(['Agree a draw', 'Black resigns', 'Back to the dashboard']);
  });

  test('should say who resigned and who wins', async () => {
    openChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

    await gameMenu.choose('Black resigns');

    expect(await chessGame.said('Black resigned. White wins.')).toBeVisible();
  });

  test('should say that the players agreed a draw', async () => {
    openChessGame();

    await gameMenu.choose('Agree a draw');

    expect(await chessGame.said('The players agreed a draw.')).toBeVisible();
  });

  test('should tell a screen reader the result alone', async () => {
    openChessGame();
    await chessBoard.press('e2');
    await chessBoard.press('e4');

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

    await chessBoard.press('e2');

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say that a square does nothing once the game has ended', async () => {
    openChessGame();

    await gameMenu.choose('White resigns');

    expect(await chessBoard.square('e2')).toHaveAttribute('aria-disabled', 'true');
  });

  test('should not say that a square does nothing while the game is on', async () => {
    openChessGame();

    expect(await chessBoard.square('e2')).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('should still step between squares once the game has ended', async () => {
    openChessGame();
    await gameMenu.choose('White resigns');
    await chessBoard.press('e2');

    await chessBoard.step('ArrowRight');

    expect(await chessBoard.square('e3')).toHaveFocus();
  });

  test('should offer neither a draw nor resigning once the game has ended', async () => {
    openChessGame();

    await gameMenu.choose('Agree a draw');

    expect(await gameMenu.offers()).toEqual(['Play again', 'Back to the dashboard']);
  });

  test('should keep the tab stop on the square the reader moved to', async () => {
    openChessGame();
    await chessBoard.tabInto();
    await chessBoard.step('ArrowRight');

    await chessBoard.tabBack();
    await chessBoard.tabInto();

    expect(await chessBoard.square('e3')).toHaveFocus();
  });
});
