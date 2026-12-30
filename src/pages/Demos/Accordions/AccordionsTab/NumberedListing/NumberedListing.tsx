import {FC, PropsWithChildren, useId} from 'react';
import {BreakableWords} from '../../../BreakableWords';
import {carve, fileNames, lines, Sample} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import './NumberedListing.css';

export type Numbering = {
  readonly piece: string;
  readonly noteNumbers: readonly number[];
};

type Props = {
  heading: string;
  source: Sample;
  numbered: readonly Numbering[];
};

export const NumberedListing: FC<PropsWithChildren<Props>> = ({heading, source, numbered, children}) => {
  const headingId = useId();
  const listed = numbered.reduce((carved, {piece, noteNumbers}) => lines.numbered(carved, piece, noteNumbers),
    carve.between(source, '<ul>', '</ul>'));
  return <figure className="numbered-listing outlined-card ink" aria-labelledby={headingId}>
    <figcaption className="bar code-paper-filled muted-rule-below caption inverse-ink">
      <span className="uppercase" id={headingId}>{heading}</span>
      <a className="source-link inverse-signpost reachable" href={source.url} target="_blank" rel="noreferrer">
        <BreakableWords sign="/" words={fileNames.of(source.path)}/> on GitHub</a>
    </figcaption>
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={listed}/></code></pre>
    <ol className="notes field-inverse-filled inverse-ink">{children}</ol>
  </figure>;
};
