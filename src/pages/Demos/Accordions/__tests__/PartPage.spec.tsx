import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {site} from '@pages/__test_support';

describe('an accordions part’s page', () => {
  test('an address naming no part of the accordions tab says there is no room there', async () => {
    render(<TestApp at={demosAt('accordions/the-guess')}/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
  });
});
