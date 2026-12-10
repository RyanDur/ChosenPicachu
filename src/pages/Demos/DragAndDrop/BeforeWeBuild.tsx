import {FC, useId} from 'react';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import './BeforeWeBuild.css';

export const BeforeWeBuild: FC = () => {
  const headingId = useId();
  return <section className="before-we-build" aria-labelledby={headingId}>
    <h2 id={headingId} className="caption uppercase">Before we build</h2>
    <p className="paragraph">The browser has shipped its own drag and drop for twenty years, and most of us have reached
      for a library anyway, because the native drag looked wrong, dropped in the wrong place, or could not be done with
      a keyboard.</p>
    <p className="paragraph">Script does only what the platform does not yet do: making room as you hover; showing the
      item where it came from, or hiding it; sliding the neighbors, or not.</p>
    <p className="paragraph">Showing the item or hiding it is a dial. A dial is a control that sets how a build
      behaves, as the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink> says. The dial sits in its own panel,
      and the exhibit changes to match it. Sliding the neighbors or not is part 6’s choice.</p>
    <p className="paragraph">As we go, we build each of those three behaviors and say what it costs.</p>
  </section>;
};
