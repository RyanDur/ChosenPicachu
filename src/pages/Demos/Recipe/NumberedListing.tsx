import {FC, PropsWithChildren, useId} from 'react';
import {Sample} from './sample';
import {fileNames} from './fileNames';
import './NumberedListing.css';

type Props = {
  heading: string;
  source: Sample;
};

export const NumberedListing: FC<PropsWithChildren<Props>> = ({heading, source, children}) => {
  const headingId = useId();
  return <figure className="numbered-listing card ink hairline-outline rounded-corners" aria-labelledby={headingId}>
    <figcaption className="bar code-paper-filled muted-rule-below caption inverse-ink">
      <span className="uppercase" id={headingId}>{heading}</span>
      <a className="inverse-signpost reachable" href={source.url} target="_blank" rel="noreferrer">
        {fileNames.of(source.path)} on GitHub</a>
    </figcaption>
    {children}
  </figure>;
};
