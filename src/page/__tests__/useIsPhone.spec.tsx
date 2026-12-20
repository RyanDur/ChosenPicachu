import {render} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {LaidOut, laidOut} from '../__test_support/laidOut';

describe('a part of the page that asks whether it is on a phone', () => {
  test('should be told again each time the window turns into one and back', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><LaidOut/></TestApp>);
    expect(await laidOut.says('desktop')).toBeVisible();

    page.turnsInto('phone');

    expect(await laidOut.says('phone')).toBeVisible();
    page.turnsInto('desktop');
    expect(await laidOut.says('desktop')).toBeVisible();
  });
});
