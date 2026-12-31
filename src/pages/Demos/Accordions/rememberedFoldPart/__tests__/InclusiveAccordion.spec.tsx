import {render} from '@testing-library/react';
import {InclusiveAccordion} from '../InclusiveAccordion';
import {accordionFolds} from '../../__test_support/accordionFolds';

const folds = [{heading: 'Alpha', story: 'the first fold'}, {heading: 'Beta', story: 'the second fold'}];

describe('the accordion using checkboxes', () => {
  const accordion = accordionFolds.of('checkbox');

  test('should hold its controls in one group named folds', () => {
    render(<InclusiveAccordion folds={folds}/>);

    expect(accordion.controls()).toHaveLength(folds.length);
  });

  test('should make each fold an item of its list, with no article of its own', () => {
    render(<InclusiveAccordion folds={folds}/>);

    expect(accordion.articles()).toHaveLength(0);
    expect(accordion.items()).toHaveLength(folds.length);
  });

  test('should keep the first fold’s box checked when a reader presses a second bar', async () => {
    render(<InclusiveAccordion folds={folds}/>);
    await accordion.press('Alpha');

    await accordion.press('Beta');

    expect(accordion.control('Alpha')).toBeChecked();
    expect(accordion.control('Beta')).toBeChecked();
  });

  test('should uncheck a fold’s box when a reader presses its bar again', async () => {
    render(<InclusiveAccordion folds={folds}/>);
    await accordion.press('Alpha');
    expect(accordion.control('Alpha')).toBeChecked();

    await accordion.press('Alpha');

    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should name each fold’s text by its bar in the checkbox build', () => {
    render(<InclusiveAccordion folds={folds}/>);

    expect(accordionFolds.region('Alpha')).toHaveTextContent('the first fold');
    expect(accordionFolds.region('Beta')).toHaveTextContent('the second fold');
  });
});
