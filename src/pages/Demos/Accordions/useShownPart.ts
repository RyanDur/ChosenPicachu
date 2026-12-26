import {useLocation} from 'react-router';
import {ShownPart, shownPart} from '@pages/Demos/shownPart';
import {AccordionPart, accordionParts} from './part-pages';

export const useShownPart = (): ShownPart<AccordionPart> => shownPart(accordionParts.shownAt(useLocation().pathname));
