import {render} from '@testing-library/react';
import {Codes, DialStep, Step, StepHeading, Words} from '@pages/Demos/Recipe';
import {recipeSteps} from '@pages/Demos/Recipe/__test_support';

const twoSteps = <ol className="steps" aria-label="the steps">
  <Step>
    <StepHeading title="Open a gap"/>
    <Words><p>the gap opens</p></Words>
    <Codes><p>gap code</p></Codes>
  </Step>
  <DialStep>
    <StepHeading title="Slide out"/>
    <Words><p>the panel slides</p></Words>
    <Codes><p>slide code</p></Codes>
  </DialStep>
</ol>;

describe('a step', () => {
  test('names its words by its heading', () => {
    render(twoSteps);

    expect(recipeSteps.words('Slide out')).toHaveTextContent('the panel slides');
  });

  test('names its code by its heading', () => {
    render(twoSteps);

    expect(recipeSteps.code('Open a gap')).toHaveTextContent('gap code');
  });
});
