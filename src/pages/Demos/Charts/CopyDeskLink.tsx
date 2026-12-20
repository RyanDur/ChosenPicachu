import {FC} from 'react';
import {asyncTryCatch, maybe} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {DemoButton} from '@pages/Demos/DemoButton';
import {DeskCopy, deskCopy} from './deskCopy';
import {useDeskCopy} from './useDeskCopy';
import {useDeskLink} from './useDeskLink';

const offer = 'copy the link to this desk';

const outcomesSaid: Record<DeskCopy['outcome'], string> =
  {unasked: '', asked: '', copied: 'link copied', refused: 'the browser refused the copy'};

export const CopyDeskLink: FC = () => {
  const {clipboard} = useEnvironment();
  const deskLink = useDeskLink().whole;
  const [{outcome, press}, dispatch] = useDeskCopy();
  const copies = (link: string): void => {
    const copied = (): void => dispatch(deskCopy.answered(press + 1, 'copied'));
    const refused = (): void => dispatch(deskCopy.answered(press + 1, 'refused'));
    dispatch(deskCopy.asked());
    maybe(clipboard).either(
      board => void asyncTryCatch(() => board.writeText(link), () => 'refused')
        .onSuccess(copied)
        .onFailure(refused),
      refused);
  };
  return <>
    <DemoButton type="button" className="button primary reachable"
      disabled={deskLink.either(() => false, () => true)}
      onClick={() => deskLink.map(copies)}>{offer}</DemoButton>
    <output>{outcomesSaid[outcome]}</output>
  </>;
};
