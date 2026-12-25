import {useLocation} from 'react-router';
import {ShownPart, shownPart} from '@pages/Demos/shownPart';
import {ZIndexPart, zIndexParts} from './part-pages';

export const useShownPart = (): ShownPart<ZIndexPart> => shownPart(zIndexParts.shownAt(useLocation().pathname));
