import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {DemoTopics} from '@pages/Demos/demoTopics';
import {TabLink} from '../TabLink';

describe('a link to a tab', () => {
  test('should stay a link to its heading on its own tab’s page', () => {
    render(<TestApp at={demosAt('accordions')}><p><TabLink to={DemoTopics.accordions} heading="fold-choices-heading">rules</TabLink></p></TestApp>);

    expect(demosPage.signpost('rules')).toHaveAttribute('href', `${demosAt('accordions')}#fold-choices-heading`);
  });
});
