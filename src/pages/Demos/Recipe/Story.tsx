import {FC, PropsWithChildren} from 'react';
import {useRanks} from './useRanks';
import {FoldedSteps} from './FoldedSteps';
import {FoldBar} from './FoldBar';
import {StepTally} from './StepTally';

type Told = PropsWithChildren<{titleId: string; can: string; soThat: string; open?: boolean}>;

export const Story: FC<Told> = ({titleId, can, soThat, children, open}) => {
  const {story: Can} = useRanks();
  return <FoldedSteps titleId={titleId} open={open}>
    <FoldBar>
      <Can className="can paragraph bold" id={titleId}>{can}</Can>
      <p className="so-that paragraph italic muted-ink">so that {soThat}</p>
      <StepTally/>
    </FoldBar>
    {children}
  </FoldedSteps>;
};
