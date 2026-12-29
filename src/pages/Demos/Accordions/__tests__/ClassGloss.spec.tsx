import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {ClassGloss} from '../ClassGloss';

describe('the gloss of class', () => {
  test('should send class to the accordions part that teaches it, by the part’s title', () => {
    render(<TestApp at="/"><p><ClassGloss/></p></TestApp>);

    expect(demosPage.signpost('A box remembers the fold, and a rule reads it'))
      .toHaveAttribute('href', demosAt('accordions/a-box-remembers-the-fold'));
  });

  test('should send rules to the exhibit’s source on the accordions tab, where they are defined, with the query carried', () => {
    render(<TestApp at="/?demos-fold-type=inclusive"><p><ClassGloss/></p></TestApp>);

    expect(demosPage.signpost('rules'))
      .toHaveAttribute('href', `${demosAt('accordions', '?demos-fold-type=inclusive')}#exhibit-source-heading`);
  });
});
