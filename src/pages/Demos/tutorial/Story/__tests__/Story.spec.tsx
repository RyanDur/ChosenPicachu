import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {render, waitFor} from '@testing-library/react';
import {Step, StepHeading} from '@pages/Demos/tutorial';
import {Story} from '@pages/Demos/tutorial/Story';
import {tutorialFolds} from '@pages/Demos/tutorial/__test_support';

const card = (title: string): HTMLElement => tutorialFolds.titled(document.body, title);

describe('a story card', () => {
  test('counts the steps its build lists', () => {
    render(<TestApp at="/"><ol className="arcs">
      <Story titleId="told" can="The reader can follow two steps" soThat="the build is short">
        <ol className="steps" aria-label="the steps">
          <Step className="shadow-badge-before">
            <StepHeading title="First"/>one</Step>
          <Step className="shadow-badge-before">
            <StepHeading title="Second"/>two</Step>
        </ol>
      </Story>
    </ol></TestApp>);

    expect(tutorialFolds.tally(card('The reader can follow two steps'))).toHaveTextContent(/^2 steps$/);
  });

  test('with one step says 1 step', () => {
    render(<TestApp at="/"><ol className="arcs">
      <Story titleId="told" can="The reader can follow one step" soThat="the build is shortest">
        <ol className="steps" aria-label="the steps">
          <Step className="shadow-badge-before">
            <StepHeading title="Only"/>one</Step>
        </ol>
      </Story>
    </ol></TestApp>);

    expect(tutorialFolds.tally(card('The reader can follow one step'))).toHaveTextContent(/^1 step$/);
  });

  test('with no build shows no step tally', () => {
    render(<TestApp at="/"><ol className="arcs">
      <Story titleId="told" can="The reader can read prose alone" soThat="nothing is built">
        <p>prose alone</p>
      </Story>
    </ol></TestApp>);

    expect(tutorialFolds.queryTally(card('The reader can read prose alone'))).not.toBeInTheDocument();
  });

  test('a story that arrival opened closes on one press', async () => {
    render(<TestApp at="/#told-first"><ol className="arcs">
      <Story titleId="told" can="The reader can arrive at a step" soThat="a link can point inside a story">
        <ol className="steps" aria-label="the steps">
          <Step className="shadow-badge-before" id="told-first">
            <StepHeading title="First"/>one</Step>
        </ol>
      </Story>
    </ol></TestApp>);
    await waitFor(() => expect(card('The reader can arrive at a step')).toHaveAttribute('open'));

    await tutorialFolds.press(document.body, 'The reader can arrive at a step');

    expect(card('The reader can arrive at a step')).not.toHaveAttribute('open');
  });

  test('a reader sent to a step inside a closed story lands on the step and keeps its fragment', async () => {
    render(<TestApp at="/#told-first"><ol className="arcs">
      <Story titleId="told" can="The reader can arrive at a step" soThat="a link can point inside a story">
        <ol className="steps" aria-label="the steps">
          <Step className="shadow-badge-before" id="told-first">
            <StepHeading title="First"/>one</Step>
        </ol>
      </Story>
    </ol></TestApp>);

    await waitFor(() => expect(tutorialFolds.stepHeaded(document.body, 'First')).toHaveFocus());
    expect(appAddress.fragment()).toBe('#told-first');
  });

  test('a reader who presses a story leaves the address as it was, fragment and all', async () => {
    render(<TestApp cameFrom="/before" at="/#told-first"><ol className="arcs">
      <Story titleId="told" can="The reader can arrive at a step" soThat="a link can point inside a story">
        <ol className="steps" aria-label="the steps">
          <Step className="shadow-badge-before" id="told-first">
            <StepHeading title="First"/>one</Step>
        </ol>
      </Story>
      <Story titleId="next" can="The reader can open the next story" soThat="reading goes on">
        <p>the next story</p>
      </Story>
    </ol></TestApp>);
    await waitFor(() => expect(tutorialFolds.stepHeaded(document.body, 'First')).toHaveFocus());

    await tutorialFolds.press(document.body, 'The reader can open the next story');

    expect(card('The reader can open the next story')).toHaveAttribute('open');
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe('/before'));
    await appAddress.forward();
    await waitFor(() => expect(appAddress.shown()).toBe('/'));
    expect(appAddress.fragment()).toBe('#told-first');
  });
});
