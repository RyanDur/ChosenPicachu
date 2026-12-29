import {render} from '@testing-library/react';
import {ExclusiveAccordion} from '../ExclusiveAccordion';
import {ExclusiveMeasuredAccordion} from '../ExclusiveMeasuredAccordion';
import {InclusiveAccordion} from '../InclusiveAccordion';
import {InclusiveMeasuredAccordion} from '../InclusiveMeasuredAccordion';
import {accordionFolds, foldTextUnder} from '../__test_support/build';

const folds = [{heading: 'Alpha', story: 'the first fold'}, {heading: 'Beta', story: 'the second fold'}];

describe('the accordion using checkboxes', () => {
  const accordion = accordionFolds('checkbox');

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

    await accordion.press('Alpha');

    expect(accordion.control('Alpha')).not.toBeChecked();
  });
});

describe('the accordion using a radio group', () => {
  const accordion = accordionFolds('radio');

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

    await accordion.press('Beta');

    expect(accordion.control('Beta')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });

  test('should uncheck the open fold’s radio when a reader presses the Close bar', async () => {
    render(<ExclusiveAccordion folds={folds}/>);
    await accordion.press('Alpha');

    await accordion.press('Close');

    expect(accordion.control('Close')).toBeChecked();
    expect(accordion.control('Alpha')).not.toBeChecked();
  });
});

describe('the measured accordion using checkboxes', () => {
  const accordion = accordionFolds('checkbox');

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

    await accordion.press('Alpha');

    expect(accordion.control('Alpha')).not.toBeChecked();
  });
});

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
});

describe('the builds we used to make', () => {
  test('should name each fold’s text by its bar in the checkbox build', () => {
    render(<InclusiveAccordion folds={folds}/>);

    expect(foldTextUnder('Alpha')).toHaveTextContent('the first fold');
    expect(foldTextUnder('Beta')).toHaveTextContent('the second fold');
  });

  test('should name each fold’s text by its bar in the radio build', () => {
    render(<ExclusiveAccordion folds={folds}/>);

    expect(foldTextUnder('Alpha')).toHaveTextContent('the first fold');
    expect(foldTextUnder('Beta')).toHaveTextContent('the second fold');
  });

  test('should name each fold’s text by its bar in the measured checkbox build', () => {
    render(<InclusiveMeasuredAccordion folds={folds}/>);

    expect(foldTextUnder('Alpha')).toHaveTextContent('the first fold');
    expect(foldTextUnder('Beta')).toHaveTextContent('the second fold');
  });

  test('should name each fold’s text by its bar in the measured radio build', () => {
    render(<ExclusiveMeasuredAccordion folds={folds}/>);

    expect(foldTextUnder('Alpha')).toHaveTextContent('the first fold');
    expect(foldTextUnder('Beta')).toHaveTextContent('the second fold');
  });
});
