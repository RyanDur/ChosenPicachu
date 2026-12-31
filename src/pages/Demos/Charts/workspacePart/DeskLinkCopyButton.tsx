import {FC} from 'react';
import {asyncTryCatch, maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {DemoButton} from '@pages/Demos/DemoButton';
import {DeskCopy, deskCopy, useDeskCopy} from './deskCopy';
import {useDeskLink} from './useDeskLink';

const offer = 'copy the link to this desk';

const outcomesSaid: Record<DeskCopy['outcome'], string> =
  {unasked: '', asked: '', copied: 'link copied', refused: 'the browser refused the copy'};

export const DeskLinkCopyButton: FC = () => {
  const {clipboard} = usePage().navigator;
  const deskLink = useDeskLink().whole;
  const [{outcome, press}, dispatch] = useDeskCopy();
  const copies = (link: string): void => {
    const pressed = press + 1;
    const copied = (): void => dispatch(deskCopy.answered({press: pressed, answer: 'copied'}));
    const refused = (): void => dispatch(deskCopy.answered({press: pressed, answer: 'refused'}));
    dispatch(deskCopy.asked({press: pressed}));
    maybe(clipboard).either(
      offered => void asyncTryCatch(() => offered.writeText(link), () => 'refused')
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
