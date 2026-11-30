import {FC, useState} from 'react';
import {asyncTryCatch, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useDeskLink} from './useDeskLink';

type Copy = {kind: 'unasked'} | {kind: 'copied'; link: string} | {kind: 'refused'};

const offer = 'copy the link to this desk';

const labelOf = (copy: Copy, link: string): string => {
  switch (copy.kind) {
    case 'unasked':
      return offer;
    case 'copied':
      return copy.link === link ? 'link copied' : offer;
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
  return <button type="button" className="button primary reachable"
    disabled={deskLink.either(() => false, () => true)}
    onClick={() => deskLink.map(copies)}>
    {deskLink.map(link => labelOf(copy, link)).orElse(offer)}
  </button>;
};
