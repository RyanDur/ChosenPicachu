import {FC} from 'react';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

export const Room: FC = () => useShownPart().either(page => <PartPage page={page}/>, () => null);
