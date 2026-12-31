import {FC} from 'react';
import {Kind, Token} from '../highlight';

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

export const InkedCode: FC<{tokens: readonly Token[]}> = ({tokens}) =>
  tokens.map(({text, kind}, at) =>
    kind === 'plain' ? text : <span className={inkLook[kind]} key={at}>{text}</span>);
