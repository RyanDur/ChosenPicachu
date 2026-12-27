import {describe, expect, it} from 'vitest';
import {waitFor} from '@testing-library/react';
import {plainTableParts} from '../__test_support';

describe('the parts in a plain table, which sends no box', () => {
  it('does not lift a header that is pressed, so an arrow key still moves its column', async () => {
    plainTableParts.shown();
    await plainTableParts.holdHeader('trades');

    await plainTableParts.moveColumnByKey('trades');

    await waitFor(() => expect(plainTableParts.told()).toHaveTextContent(/^trades moved$/));
  });

  it('does not lift a row whose grip is pressed, so letting go carries nothing home', async () => {
    plainTableParts.shown();
    await plainTableParts.pressAndLetGoOfGrip('hour');

    await plainTableParts.moveRowByKey('hour');

    await waitFor(() => expect(plainTableParts.told()).toHaveTextContent(/^hour moved$/));
  });
});
