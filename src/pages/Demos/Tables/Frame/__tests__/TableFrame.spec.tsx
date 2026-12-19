import {render, screen} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {TableFrame} from '../TableFrame';

describe('a frame that was given no table', () => {
  test('says the table could not be assembled', async () => {
    render(<TestApp><TableFrame/></TestApp>);

    expect(await screen.findByRole('alert')).toHaveTextContent('the table could not be assembled');
  });
});
