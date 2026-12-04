import {FC, useState} from 'react';
import {asyncTryCatch, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useDeskLink} from './useDeskLink';

type Copy = 'unasked' | 'asked' | 'copied' | 'refused';

const offer = 'copy the link to this desk';

const outcomes: Record<Copy, string> = {unasked: '', asked: '', copied: 'link copied', refused: 'the browser refused the copy'};

type Press = {readonly copy: Copy; readonly number: number};

export const CopyDeskLink: FC = () => {
  const {clipboard} = useEnvironment();
  const deskLink = useDeskLink().whole;
  const [press, setPress] = useState<Press>({copy: 'unasked', number: 0});
  const copies = (link: string): void => {
    const number = press.number + 1;
    const answered = (copy: Copy) => (): void =>
      setPress(latest => latest.number === number ? {copy, number} : latest);
    setPress({copy: 'asked', number});
    maybe(clipboard).either(
      board => void asyncTryCatch(() => board.writeText(link), () => 'refused')
        .onSuccess(answered('copied'))
        .onFailure(answered('refused')),
      answered('refused'));
  };
  return <>
    <DemoButton type="button" className="button primary reachable"
      disabled={deskLink.either(() => false, () => true)}
      onClick={() => deskLink.map(copies)}>{offer}</DemoButton>
    <output>{outcomes[press.copy]}</output>
  </>;
};
