import {render} from '@testing-library/react';
import {ExclusiveMeasuredAccordion} from '../ExclusiveMeasuredAccordion';
import {accordionFolds} from '../../__test_support/accordionFolds';

const folds = [{heading: 'Alpha', story: 'the first fold'}, {heading: 'Beta', story: 'the second fold'}];

describe('the measured accordion using a radio group', () => {
  const accordion = accordionFolds.of('radio');

  test('should start on the Close bar, with no fold’s radio checked', () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the first fold’s radio when a reader presses a second bar', async () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);
    await accordion.press('Alpha');
    expect(accordion.control('Alpha')).toBeChecked();

    await accordion.press('Beta');

    expect(accordion.control('Beta')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the open fold’s radio when a reader presses the Close bar', async () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);
    await accordion.press('Alpha');
    expect(accordion.control('Alpha')).toBeChecked();

    await accordion.press('Close');

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should keep one accordion’s fold open when a reader opens a fold of another on the same page', async () => {
    render(<>
      <section aria-label="one"><ExclusiveMeasuredAccordion folds={folds}/></section>
      <section aria-label="other"><ExclusiveMeasuredAccordion folds={folds}/></section>
    </>);
    const [one, other] = ['one', 'other'].map(name => accordionFolds.inside('radio', accordionFolds.region(name)));
    await one.press('Alpha');

    await other.press('Beta');

    expect(one.control('Alpha')).toBeChecked();
    expect(other.control('Beta')).toBeChecked();
  });

  test('should name each fold’s text by its bar in the measured radio build', () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);

    expect(accordionFolds.region('Alpha')).toHaveTextContent('the first fold');
    expect(accordionFolds.region('Beta')).toHaveTextContent('the second fold');
  });
});
