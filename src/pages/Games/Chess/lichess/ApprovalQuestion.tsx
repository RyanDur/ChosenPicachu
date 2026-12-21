import {FC, PropsWithChildren} from 'react';
import {is} from '@ryandur/sand';
import {approvalNotGiven} from './approvalNotGiven';
import {LeavingContext, leavings, useLeaving} from './leaving';
import {usePlayer} from './usePlayer';
import './ApprovalQuestion.css';

const Question: FC<PropsWithChildren> = ({children}) => {
  const {whenSignedIn, leavesForLichess} = usePlayer();
  const {leaving, dispatch} = useLeaving();
  const goesOn = (keep: boolean): void => {
    dispatch(leavings.tried());
    leavesForLichess(keep).onFailure(why => dispatch(leavings.refused({why})));
  };
  return whenSignedIn(({kept}) => <>
    {is(children) && <p className="paragraph">{children}</p>}
    <button type="button" className="approval-go club-pressable borderless rounded-corners paragraph bold reachable"
      onClick={() => goesOn(kept)}>Continue with Lichess</button>
    <output className="paragraph refusal-ink">{leavings.said(leaving, approvalNotGiven)}</output>
  </>);
};

export const ApprovalQuestion: FC<PropsWithChildren> = ({children}) =>
  <LeavingContext><Question>{children}</Question></LeavingContext>;
