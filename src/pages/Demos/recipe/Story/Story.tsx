import {FC, PropsWithChildren} from 'react';
import {StepCountProvider} from './StepCountProvider';
import {StepTally} from './StepTally';
import '../../story-steps.css';

type Told = PropsWithChildren<{titleId: string; can: string; soThat: string}>;

export const Story: FC<Told> = ({titleId, can, soThat, children}) =>
  <li tabIndex={-1}>
    <details className="arc" aria-labelledby={titleId}>
      <StepCountProvider>
        <summary className="fold-bar sub-title-glyph-before">
          <hgroup className="story raised-card">
            <h3 className="can paragraph bold pretty-wrapped" id={titleId}>{can}</h3>
            <p className="so-that paragraph quietly-said pretty-wrapped">so that {soThat}</p>
            <StepTally/>
          </hgroup>
        </summary>
        {children}
      </StepCountProvider>
    </details>
  </li>;
