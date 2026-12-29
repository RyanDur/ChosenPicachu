import {useLocation} from 'react-router';
import {ShownPart, shownPart} from '@pages/Demos/part';
import {AccordionPart, accordionParts} from './partPages';

export const useShownPart = (): ShownPart<AccordionPart> => shownPart(accordionParts.shownAt(useLocation().pathname));
