import {FC} from 'react';
import {Tabs} from '@pages/Demos/tab';
import {TabLink} from '@pages/Demos/TabLink';
import {useControls} from '../../readerSettings/useControls';
import {foldInput} from '../folds';
import {PartLink} from '../partLinks';
import {HeadingLink} from './HeadingLink';
import {exhibitSourceHeadingId} from '../exhibitSourceHeadingId';

export const PlatformIntroduction: FC = () => {
  const input = foldInput.of(useControls().foldType);
  return <p className="paragraph">This part builds on “<HeadingLink heading="html-alone-heading"/>”, with
    “<TabLink to={Tabs.accordions} heading={exhibitSourceHeadingId}>The exhibit’s source</TabLink>” under
    it, for details and summary, and on “<PartLink part="a-box-remembers-the-fold"/>”, for the {input} build it
    replaces.</p>;
};
