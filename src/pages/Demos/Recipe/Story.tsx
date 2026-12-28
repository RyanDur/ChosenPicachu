import {FC, PropsWithChildren} from 'react';
import {classes} from '@components';
import {CountedSteps} from './CountedSteps';
import {StepTally} from './StepTally';
import {foldLook} from './foldLook';
import {foldBarLook} from './foldBarLook';
import {foldCardLook} from './foldCardLook';
import '../Recipe.css';

type Told = PropsWithChildren<{titleId: string; can: string; soThat: string}>;

export const Story: FC<Told> = ({titleId, can, soThat, children}) =>
  <li tabIndex={-1}>
    <details className={foldLook} aria-labelledby={titleId}>
      <CountedSteps>
        <summary className={foldBarLook}>
          <hgroup className={classes.of('story', foldCardLook)}>
            <h3 className="can paragraph bold pretty-wrapped" id={titleId}>{can}</h3>
            <p className="so-that paragraph italic muted-ink pretty-wrapped">so that {soThat}</p>
            <StepTally/>
          </hgroup>
        </summary>
        {children}
      </CountedSteps>
    </details>
  </li>;
