import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {site} from '@pages/__test_support';
import {chessBoard} from '../__test_support/chessBoard';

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

  test('the games page sets a game of chess for two players at one screen', async () => {
    render(<TestApp at={Paths.games}/>);

    expect(await screen.findByRole('region', {name: 'A game of chess for two players at this screen'}))
      .toContainElement(await chessBoard.found());
  });
});

describe('the chess board', () => {
  test('should name each of its sixty-four squares, a to h down and 1 to 8 across, all empty', async () => {
    render(<TestApp at={Paths.games}/>);

    const names = await chessBoard.squareNames();

    expect([names.length, names[0], names[1], names[8], names[63]])
      .toEqual([64, 'a1, empty', 'a2, empty', 'b1, empty', 'h8, empty']);
  });

  test('should hold one tab stop, on e2, and Tab should leave the board from it', async () => {
    render(<TestApp at={Paths.games}/>);
    (await chessBoard.square('e2')).focus();

    await userEvent.tab();

    expect(await chessBoard.holdsFocus()).toBe(false);
  });

  test('should move the reader’s place to the next square with an arrow key', async () => {
    render(<TestApp at={Paths.games}/>);
    (await chessBoard.square('e2')).focus();

    await userEvent.keyboard('{ArrowDown}');

    expect(await chessBoard.square('f2')).toHaveFocus();
  });

  test('should make a pressed square the board’s tab stop', async () => {
    render(<TestApp at={Paths.games}/>);
    await userEvent.click(await chessBoard.square('c7'));

    await userEvent.tab();
    await userEvent.tab({shift: true});

    expect(await chessBoard.square('c7')).toHaveFocus();
  });

  test('should keep the tab stop on the square the reader moved to', async () => {
    render(<TestApp at={Paths.games}/>);
    (await chessBoard.square('e2')).focus();
    await userEvent.keyboard('{ArrowRight}');

    await userEvent.tab({shift: true});
    await userEvent.tab();

    expect(await chessBoard.square('e3')).toHaveFocus();
  });
});
