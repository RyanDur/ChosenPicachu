import {FC, PropsWithChildren} from 'react';
import {is} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {approvalFailureText} from '../approvalFailureText';
import {DepartureProvider, departures, useDeparture} from '../departure';
import './ApprovalQuestion.css';

const Question: FC<PropsWithChildren> = ({children}) => {
  const {whenSignedIn, leavesForLichess} = usePlayer();
  const {departure, dispatch} = useDeparture();
  const goesOn = (keep: boolean): void => {
    dispatch(departures.tried());
    leavesForLichess(keep).onFailure(why => dispatch(departures.refused({why})));
  };
  return whenSignedIn(({kept}) => <>
    {is(children) && <p className="paragraph">{children}</p>}
    <button type="button" className="approval-go club-pressable"
      onClick={() => goesOn(kept)}>Continue with Lichess</button>
    <output className="paragraph refusal-ink">{departures.said(departure, approvalFailureText)}</output>
  </>);
};

export const ApprovalQuestion: FC<PropsWithChildren> = ({children}) =>
  <DepartureProvider><Question>{children}</Question></DepartureProvider>;
