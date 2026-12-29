import {render} from '@testing-library/react';
import {StepCode, Step, StepHeading, StepWords} from '@pages/Demos/tutorial';
import {tutorialSteps} from '@pages/Demos/tutorial/__test_support';

const twoSteps = <ol className="steps" aria-label="the steps">
  <Step className="shadow-badge-before">
    <StepHeading title="Open a gap"/>
    <StepWords><p>the gap opens</p></StepWords>
    <StepCode><p>gap code</p></StepCode>
  </Step>
  <Step className="mint-badge-before">
    <StepHeading title="Slide out"/>
    <StepWords><p>the panel slides</p></StepWords>
    <StepCode><p>slide code</p></StepCode>
  </Step>
</ol>;

describe('a step', () => {
  test('names its words by its heading', () => {
    render(twoSteps);

    expect(tutorialSteps.words('Slide out')).toHaveTextContent('the panel slides');
  });

  test('names its code by its heading', () => {
    render(twoSteps);

    expect(tutorialSteps.code('Open a gap')).toHaveTextContent('gap code');
  });
});
