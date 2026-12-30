import {FC, PropsWithChildren} from 'react';
import {StepCountProvider} from './StepCountProvider';
import {StepTally} from './StepTally';
import '../../StorySteps.css';

type Props = PropsWithChildren<{titleId: string; can: string; soThat: string}>;

export const Story: FC<Props> = ({titleId, can, soThat, children}) =>
  <li tabIndex={-1}>
    <details className="arc" aria-labelledby={titleId}>
      <StepCountProvider>
        <summary className="fold-bar sub-title-glyph-before">
          <hgroup className="story raised-card">
            <h3 className="paragraph bold pretty-wrapped" id={titleId}>{can}</h3>
            <p className="paragraph quietly-said pretty-wrapped">so that {soThat}</p>
            <StepTally/>
          </hgroup>
        </summary>
        {children}
      </StepCountProvider>
    </details>
  </li>;
