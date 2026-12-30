import {maybe, Maybe} from '@ryandur/sand';
import {TimeLeft} from '@components/chess/clock';
import {useOpenGame} from '../../game/openGame';

export const useTimeLeft = (): Maybe<TimeLeft> => maybe(useOpenGame().clock).map(({left}) => left);
