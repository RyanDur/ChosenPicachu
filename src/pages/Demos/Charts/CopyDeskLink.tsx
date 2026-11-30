import {FC, useState} from 'react';
import {asyncTryCatch, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useDeskLink} from './useDeskLink';

type Copy = {kind: 'unasked'} | {kind: 'copied'; link: string} | {kind: 'refused'};

const offer = 'copy the link to this desk';

const outcomeOf = (copy: Copy, link: string): string => {
  switch (copy.kind) {
    case 'unasked':
      return '';
    case 'copied':
      return copy.link === link ? 'link copied' : '';
    case 'refused':
      return 'the browser refused the copy';
  }
};

export const CopyDeskLink: FC = () => {
  const {clipboard} = useEnvironment();
  const deskLink = useDeskLink();
  const [copy, setCopy] = useState<Copy>({kind: 'unasked'});
  const refused = (): void => setCopy({kind: 'refused'});
  const copies = (link: string): void => maybe(clipboard).either(
    board => void asyncTryCatch(() => board.writeText(link), () => 'refused')
      .onSuccess(() => setCopy({kind: 'copied', link}))
      .onFailure(refused),
    refused);
  return <>
    <button type="button" className="button primary reachable"
      disabled={deskLink.either(() => false, () => true)}
      onClick={() => deskLink.map(copies)}>{offer}</button>
    <output>{deskLink.map(link => outcomeOf(copy, link)).orElse('')}</output>
  </>;
};
