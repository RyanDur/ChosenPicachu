import {FC, PropsWithChildren} from 'react';
import {has} from '@ryandur/sand';

type Props = PropsWithChildren<{
  indent: string;
  noteNumbers?: readonly number[];
}>;

export const WrittenLine: FC<Props> = ({indent, noteNumbers = [], children}) => <>
  {has(indent) && <span className="indent">{indent}</span>}
  {children}
  {has(noteNumbers) && <span className="note-numbers" aria-hidden="true">
    {noteNumbers.map(number => <span className="number-mark inked-pill" key={number}>{number}</span>)}</span>}
  {'\n'}
</>;
