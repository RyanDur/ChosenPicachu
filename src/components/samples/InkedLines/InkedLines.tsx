import {FC} from 'react';
import {classes} from '@components';
import {Label} from '../highlight';
import {excerpts} from './excerpts';
import {InkedCode} from './InkedCode';
import {Line} from '../sample';
import {WrittenLine} from './WrittenLine';
import './InkedLines.css';

type Props = {
  label: Label;
  lines: readonly Line[];
};

const splitIndent = (text: string): {indent: string; code: string} => {
  const code = text.trimStart();
  return {indent: text.slice(0, text.length - code.length), code};
};

export const InkedLines: FC<Props> = ({label, lines}) => {
  const indented = lines.map(({text}) => splitIndent(text));
  const inked = excerpts.tokensOf(label, lines.map((line, at) => ({...line, text: indented[at].code})));
  return <>{lines.map(({dim = false, marked = false, noteNumbers}, at) => {
    const {indent, code} = indented[at];
    return marked
      ? <mark className={classes.of('line code-marked-filled inverse-ink', dim && 'comment-ink italic')} key={at}>
        <WrittenLine indent={indent} noteNumbers={noteNumbers}>{code}</WrittenLine></mark>
      : <span className={classes.of('line', dim && 'comment-ink italic')} key={at}>
        <WrittenLine indent={indent} noteNumbers={noteNumbers}><InkedCode tokens={inked[at]}/></WrittenLine></span>;
  })}</>;
};
