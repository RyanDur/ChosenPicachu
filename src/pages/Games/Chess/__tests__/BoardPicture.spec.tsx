import {render, screen} from '@testing-library/react';
import {BoardPicture} from '../BoardPicture';

describe('the picture of a game', () => {
  test('should be named for a new game before a move is played', () => {
    render(<BoardPicture moves={[]}/>);

    expect(screen.getByRole('img', {name: 'A board set up for a new game'})).toBeVisible();
  });

  test('should count one move', () => {
    render(<BoardPicture moves={[{from: 'e2', to: 'e4'}]}/>);

    expect(screen.getByRole('img', {name: 'The board after 1 move'})).toBeVisible();
  });

  test('should count many moves', () => {
    render(<BoardPicture moves={[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]}/>);

    expect(screen.getByRole('img', {name: 'The board after 2 moves'})).toBeVisible();
  });
});
