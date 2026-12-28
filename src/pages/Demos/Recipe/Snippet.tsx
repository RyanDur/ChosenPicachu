import {FC} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {Label} from './highlight';
import {Line} from './sample';
import {InkedLines} from './InkedLines';
import {fileNames} from './fileNames';
import {writtenForThisPage} from './written-for-this-page';
import '../Snippet.css';

type Props = {
  label: Label;
  lines: readonly Line[];
  saysWritten?: boolean;
};

type Source = {path: string; url: string; owner?: string; first: number; last: number; fromTheExhibit: boolean};

const sourcesOf = (lines: readonly Line[]): Source[] =>
  lines.reduce<Source[]>((sources, {from}) => maybe(from).map(({file: {path, url, owner}, line, kind}) => {
    const known = sources.find(source => source.path === path);
    return known
      ? sources.map(source => source === known
        ? {
          ...known,
          first: Math.min(known.first, line),
          last: Math.max(known.last, line),
          fromTheExhibit: known.fromTheExhibit && kind === 'exhibit'
        }
        : source)
      : [...sources, {path, url, owner, first: line, last: line, fromTheExhibit: kind === 'exhibit'}];
  }).orElse(sources), []);

const linesOnGitHub = ({url, first, last}: Source): string => `${url}#L${first}-L${last}`;

export const Snippet: FC<Props> = ({label, lines, saysWritten = false}) => {
  const sources = sourcesOf(lines);
  const exhibitFiles = sources.filter(({fromTheExhibit}) => fromTheExhibit);
  const sharedFiles = sources.filter(({fromTheExhibit}) => not(fromTheExhibit));
  return <figure className="sample">
    <pre className="snippet listing rounded-corners monospaced">
      <span className="lang caption uppercase comment-ink" aria-hidden="true">{label}</span>
      <code><InkedLines label={label} lines={lines}/></code>
    </pre>
    {(has(sources) || saysWritten) && <figcaption className="sources caption ink">
      {exhibitFiles.map(source => <a key={source.path} className="signpost reachable"
        href={linesOnGitHub(source)} target="_blank" rel="noreferrer">
        {fileNames.of(source.path, source.owner)} on GitHub</a>)}
      {has(exhibitFiles) && <p>Taken from the exhibit on this page.</p>}
      {sharedFiles.map(source => <a key={source.path} className="signpost reachable"
        href={linesOnGitHub(source)} target="_blank" rel="noreferrer">
        {fileNames.of(source.path, source.owner)} on GitHub</a>)}
      {not(has(sources)) && writtenForThisPage}
    </figcaption>}
  </figure>;
};
