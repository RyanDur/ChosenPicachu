import {FC, useState} from 'react';
import {asyncTryCatch, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useDeskLink} from './useDeskLink';

type Copy = 'unasked' | 'asked' | 'copied' | 'refused';

const offer = 'copy the link to this desk';

const outcomes: Record<Copy, string> = {unasked: '', asked: '', copied: 'link copied', refused: 'the browser refused the copy'};

export const CopyDeskLink: FC = () => {
  const {clipboard} = useEnvironment();
  const deskLink = useDeskLink();
  const [copy, setCopy] = useState<Copy>('unasked');
  const copies = (link: string): void => {
    setCopy('asked');
    maybe(clipboard).either(
      board => void asyncTryCatch(() => board.writeText(link), () => 'refused')
        .onSuccess(() => setCopy('copied'))
        .onFailure(() => setCopy('refused')),
      () => setCopy('refused'));
  };
  return <>
    <button type="button" className="button primary reachable"
      disabled={deskLink.either(() => false, () => true)}
      onClick={() => deskLink.map(copies)}>{offer}</button>
    <output>{outcomes[copy]}</output>
  </>;
};
