import {FC, PropsWithChildren} from 'react';
import {classes} from '@components';
import {useRanks} from './useRanks';
import {CountedSteps} from './CountedSteps';
import {StepTally} from './StepTally';
import {foldLook} from './foldLook';
import {foldBarLook} from './foldBarLook';
import {foldCardLook} from './foldCardLook';

type Told = PropsWithChildren<{titleId: string; can: string; soThat: string; open?: boolean}>;

export const Story: FC<Told> = ({titleId, can, soThat, children, open}) => {
  const {story: Can} = useRanks();
  return <li tabIndex={-1}>
    <details className={foldLook} open={open} aria-labelledby={titleId}>
      <CountedSteps>
        <summary className={foldBarLook}>
          <hgroup className={classes.of('story', foldCardLook)}>
            <Can className="can paragraph bold pretty-wrapped" id={titleId}>{can}</Can>
            <p className="so-that paragraph italic muted-ink pretty-wrapped">so that {soThat}</p>
            <StepTally/>
          </hgroup>
        </summary>
        {children}
      </CountedSteps>
    </details>
  </li>;
};
