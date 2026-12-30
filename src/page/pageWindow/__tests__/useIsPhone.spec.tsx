import {render} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {LayoutWords, layoutWords} from '../__test_support/layoutWords';

describe('a part of the page that asks whether it is on a phone', () => {
  test('should be told again each time the window turns into one and back', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><LayoutWords/></TestApp>);
    expect(await layoutWords.says('desktop')).toBeVisible();

    page.turnsInto('phone');

    expect(await layoutWords.says('phone')).toBeVisible();
    page.turnsInto('desktop');
    expect(await layoutWords.says('desktop')).toBeVisible();
  });
});
