import {FC, useId} from 'react';
import './TablesStories.css';

export type Example = {
  given: string;
  when: string;
  then: string;
};

export const HowWeWillKnow: FC<{readonly examples: readonly Example[]}> = ({examples}) => {
  const headingId = useId();
  return <section className="exhibit-telling" aria-labelledby={headingId}>
    <h3 id={headingId} className="caption uppercase muted-ink">How we will know it is done</h3>
    <p className="paragraph">Before we build, we ask the trader how we will know this story is done, and write down a
      few examples we can check.</p>
    <ol className="exhibit-telling">
      {examples.map(({given, when, then}) => <li key={given} className="story-example">
        <p className="paragraph"><strong className="bold">Given</strong> {given}</p>
        <p className="paragraph"><strong className="bold">When</strong> {when}</p>
        <p className="paragraph"><strong className="bold">Then</strong> {then}</p>
      </li>)}
    </ol>
  </section>;
};
