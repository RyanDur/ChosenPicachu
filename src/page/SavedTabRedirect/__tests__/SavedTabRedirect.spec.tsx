import {render} from '@testing-library/react';
import {Route} from 'react-router';
import {TestApp} from '@__test_support/TestApp';
import {appErrors} from '@__test_support/appErrors';
import {SavedTabRedirect} from '../SavedTabRedirect';

describe('the room at a section’s root', () => {
  it('should refuse to open in a section that gives no tab addresses', async () => {
    render(<TestApp at="/section/"><Route path="/section/" element={<SavedTabRedirect/>}/></TestApp>,
      {onCaughtError: () => undefined});

    expect(await appErrors.reported()).toEqual(['SavedTabRedirect needs a TabAddressesContext.Provider']);
  });
});
