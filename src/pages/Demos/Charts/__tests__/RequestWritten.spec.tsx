import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt} from '@pages/Demos/__test_support';
import {joinThePast} from '@pages/Demos/Charts/__test_support';

const thePastPage = chartPageAt('join-the-past');
const writtenAlone = chartPageAt('join-the-past', '?demos-request=typescript-alone');

beforeEach(() => {
  vi.useFakeTimers({toFake: ['setInterval', 'clearInterval']});
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the request, written', () => {
  test('starts written with AsyncResult', async () => {
    render(<TestApp at={thePastPage}/>);

    expect(await joinThePast.request('with AsyncResult')).toBeChecked();
  });

  test('written with TypeScript alone, choosing it is kept in the address', async () => {
    render(<TestApp at={thePastPage}/>);

    await joinThePast.chooseRequest('with TypeScript alone');

    expect(await appAddress.movedOnFrom(thePastPage)).toBe(writtenAlone);
  });

  test('written with TypeScript alone in the address, is shown chosen', async () => {
    render(<TestApp at={writtenAlone}/>);

    expect(await joinThePast.request('with TypeScript alone')).toBeChecked();
  });
});
