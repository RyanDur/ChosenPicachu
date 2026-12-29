import {render} from '@testing-library/react';
import {ExclusiveMeasuredAccordion} from '../ExclusiveMeasuredAccordion';
import {accordionFolds, foldTextUnder} from '../__test_support/accordionFolds';

const folds = [{heading: 'Alpha', story: 'the first fold'}, {heading: 'Beta', story: 'the second fold'}];

describe('the measured accordion using a radio group', () => {
  const accordion = accordionFolds('radio');

  test('should start on the Close bar, with no fold’s radio checked', () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the first fold’s radio when a reader presses a second bar', async () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);
    await accordion.press('Alpha');

    await accordion.press('Beta');

    expect(accordion.control('Beta')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the open fold’s radio when a reader presses the Close bar', async () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);
    await accordion.press('Alpha');

    await accordion.press('Close');

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should name each fold’s text by its bar in the measured radio build', () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);

    expect(foldTextUnder('Alpha')).toHaveTextContent('the first fold');
    expect(foldTextUnder('Beta')).toHaveTextContent('the second fold');
  });
});
