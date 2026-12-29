import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {Tabs} from '@pages/Demos/tabs';
import {TabLink} from '../TabLink';

describe('a link to a tab', () => {
  test('should stay a link to its heading on its own tab’s page', () => {
    render(<TestApp at={demosAt('accordions')}><p><TabLink to={Tabs.accordions} heading="fold-choices-heading">rules</TabLink></p></TestApp>);

    expect(demosPage.signpost('rules')).toHaveAttribute('href', `${demosAt('accordions')}#fold-choices-heading`);
  });
});
