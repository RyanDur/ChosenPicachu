import {render} from '@testing-library/react';
import {ExclusiveAccordion} from '../ExclusiveAccordion';
import {accordionFolds} from '../../__test_support/accordionFolds';

const folds = [{heading: 'Alpha', story: 'the first fold'}, {heading: 'Beta', story: 'the second fold'}];

describe('the accordion using a radio group', () => {
  const accordion = accordionFolds.of('radio');

  test('should hold its controls, the Close bar’s among them, in one group named folds', () => {
    render(<ExclusiveAccordion folds={folds}/>);

    expect(accordion.controls()).toHaveLength(folds.length + 1);
  });

  test('should make each fold, and the Close bar, an item of its list, with no article of its own', () => {
    render(<ExclusiveAccordion folds={folds}/>);

    expect(accordion.articles()).toHaveLength(0);
    expect(accordion.items()).toHaveLength(folds.length + 1);
  });

  test('should start on the Close bar, with no fold’s radio checked', () => {
    render(<ExclusiveAccordion folds={folds}/>);

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the first fold’s radio when a reader presses a second bar', async () => {
    render(<ExclusiveAccordion folds={folds}/>);
    await accordion.press('Alpha');
    expect(accordion.control('Alpha')).toBeChecked();

    await accordion.press('Beta');

    expect(accordion.control('Beta')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the open fold’s radio when a reader presses the Close bar', async () => {
    render(<ExclusiveAccordion folds={folds}/>);
    await accordion.press('Alpha');
    expect(accordion.control('Alpha')).toBeChecked();

    await accordion.press('Close');

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should name each fold’s text by its bar in the radio build', () => {
    render(<ExclusiveAccordion folds={folds}/>);

    expect(accordionFolds.region('Alpha')).toHaveTextContent('the first fold');
    expect(accordionFolds.region('Beta')).toHaveTextContent('the second fold');
  });
});
