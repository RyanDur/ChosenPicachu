import {FC, PropsWithChildren, useId} from 'react';
import {designHeading} from '@pages/Demos/headings';
import {designWords} from './design-words';

type DesignProps = PropsWithChildren<{
  answers: string;
  unanswered: string[];
}>;

export const Design: FC<DesignProps> = ({answers, unanswered, children}) => {
  const unansweredTitle = `unanswered${useId()}`;
  return <section className="phase card rounded-corners lifted" aria-labelledby={designHeading.id}>
    <h3 id={designHeading.id} className="phase-title title">{designHeading.title}</h3>
    <p className="paragraph pretty-wrapped muted-ink">{designWords.opening}</p>
    <figure className="design-still field rounded-corners muted-dashed-outline">
      {children}
      <figcaption className="paragraph">{answers}</figcaption>
    </figure>
    <section aria-labelledby={unansweredTitle} className="unanswered field rounded-corners">
      <h4 id={unansweredTitle} className="unanswered-title caption muted-ink uppercase">{designWords.unanswered}</h4>
      <ul className="unanswered-list">
        {unanswered.map(question => <li key={question}>{question}</li>)}
      </ul>
    </section>
    <p className="paragraph pretty-wrapped muted-ink">{designWords.questions}</p>
  </section>;
};
