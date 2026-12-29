import {render} from '@testing-library/react';
import {Route} from 'react-router';
import {TestApp} from '@__test_support/TestApp';
import {appErrors} from '@__test_support/errors';
import {ToSavedTab} from '../ToSavedTab';

describe('the room at a section’s root', () => {
  it('should refuse to open in a section that gives no tab addresses', async () => {
    render(<TestApp at="/section/"><Route path="/section/" element={<ToSavedTab/>}/></TestApp>,
      {onCaughtError: () => undefined});

    expect(await appErrors.reported()).toEqual(['ToSavedTab needs a TabAddressesContext.Provider']);
  });
});
