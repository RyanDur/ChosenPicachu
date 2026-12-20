import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage} from '@pages/Demos/__test_support';
import {TableFrame} from '../TableFrame';

describe('a frame that was given no table', () => {
  test('says the table could not be assembled', async () => {
    render(<TestApp><TableFrame/></TestApp>);

    expect(await demoPage.findAlert()).toHaveTextContent('the table could not be assembled');
  });
});
