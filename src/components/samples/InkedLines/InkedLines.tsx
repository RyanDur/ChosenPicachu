import {FC} from 'react';
import {has} from '@ryandur/sand';
import {classes} from '@components';
import {Kind, Label} from '../highlight';
import {excerpts} from './excerpts';
import {Line} from '../sample';
import './InkedLines.css';

type Props = {
  label: Label;
  lines: readonly Line[];
};

const splitIndent = (text: string): {indent: string; code: string} => {
  const code = text.trimStart();
  return {indent: text.slice(0, text.length - code.length), code};
};

const inkLook: Record<Exclude<Kind, 'plain'>, string> = {
  keyword: 'keyword-ink bold',
  string: 'string-ink',
  number: 'number-ink',
  comment: 'comment-ink italic',
  tag: 'tag-ink',
  attribute: 'attribute-ink',
  type: 'type-ink',
  call: 'call-ink'
};

export const InkedLines: FC<Props> = ({label, lines}) => {
  const indented = lines.map(({text}) => splitIndent(text));
  const inked = excerpts.tokensOf(label, lines.map((line, at) => ({...line, text: indented[at].code})));
  return <>{lines.map(({dim = false, marked = false, noteNumbers = []}, at) => {
    const {indent} = indented[at];
    const written = <>
      {has(indent) && <span className="indent">{indent}</span>}
      {marked ? indented[at].code : inked[at].map(({text: piece, kind}, part) =>
        kind === 'plain' ? piece : <span className={inkLook[kind]} key={part}>{piece}</span>)}
      {has(noteNumbers) && <span className="note-numbers" aria-hidden="true">
        {noteNumbers.map(number => <span className="number-mark inked-pill" key={number}>{number}</span>)}</span>}
      {'\n'}
    </>;
    return marked
      ? <mark className={classes.of('line code-marked-filled inverse-ink', dim && 'comment-ink italic')} key={at}>{written}</mark>
      : <span className={classes.of('line', dim && 'comment-ink italic')} key={at}>{written}</span>;
  })}</>;
};
