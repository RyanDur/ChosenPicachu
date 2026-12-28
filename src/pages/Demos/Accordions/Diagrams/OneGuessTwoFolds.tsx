import {FC} from 'react';
import {Box, Diagram} from '../../Recipe/Drawing';

export const OneGuessTwoFolds: FC = () =>
  <Diagram lead="One guess, two folds" height={170}
    says="Both folds stop at their own text, but the motion crosses the whole guess, so the short fold is open almost at once and shuts only after a wait.">
    <text className="drawn-caption" x={160} y={18} textAnchor="middle">max-height: the guess</text>
    <Box x={40} y={30} width={100} height={110} kind="unseen"/>
    <Box x={40} y={30} width={100} height={30} kind="clip"/>
    <Box x={50} y={36} width={80} height={18} kind="native"/>
    <text className="drawn-caption" x={86} y={160} textAnchor="middle">short: guess mostly empty</text>
    <Box x={180} y={30} width={100} height={110} kind="unseen"/>
    <Box x={180} y={30} width={100} height={80} kind="clip"/>
    <Box x={190} y={36} width={80} height={68} kind="native"/>
    <text className="drawn-caption" x={234} y={160} textAnchor="middle">tall: less of it empty</text>
  </Diagram>;
