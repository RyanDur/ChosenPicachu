import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {theWorkspacePart} from '@pages/Demos/Charts/__test_support';

describe('the workspace part', () => {
  test('should open on what the part says in the parts list', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    expect(await theWorkspacePart.opening()).toHaveTextContent(new RegExp(
      '^The trader reads several charts of the same trades together, because each one answers a different '
      + 'question, and comes back to find them as they left them\\.$'));
  });
});
