import {render} from '@testing-library/react';
import {InclusiveMeasuredAccordion} from '../InclusiveMeasuredAccordion';
import {accordionFolds} from '../../__test_support/accordionFolds';

const folds = [{heading: 'Alpha', story: 'the first fold'}, {heading: 'Beta', story: 'the second fold'}];

describe('the measured accordion using checkboxes', () => {
  const accordion = accordionFolds.of('checkbox');

  test('should keep the first fold’s box checked when a reader presses a second bar', async () => {
    render(<InclusiveMeasuredAccordion folds={folds}/>);
    await accordion.press('Alpha');

    await accordion.press('Beta');

    expect(accordion.control('Alpha')).toBeChecked();
    expect(accordion.control('Beta')).toBeChecked();
  });

  test('should uncheck a fold’s box when a reader presses its bar again', async () => {
    render(<InclusiveMeasuredAccordion folds={folds}/>);
    await accordion.press('Alpha');
    expect(accordion.control('Alpha')).toBeChecked();

    await accordion.press('Alpha');

    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should name each fold’s text by its bar in the measured checkbox build', () => {
    render(<InclusiveMeasuredAccordion folds={folds}/>);

    expect(accordionFolds.region('Alpha')).toHaveTextContent('the first fold');
    expect(accordionFolds.region('Beta')).toHaveTextContent('the second fold');
  });
});
