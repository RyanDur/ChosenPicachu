import {retiring} from '../retiring';
import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';

export const retiredChoices = {tutorial, openedStories, ...retiring([tutorial, openedStories, livingStories.param])};
