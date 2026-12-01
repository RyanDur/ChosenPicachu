import {livingStories} from './living-stories';

const tutorial = 'tut';
const openedStories = 'sort';
const names: readonly string[] = [tutorial, openedStories, livingStories.param];

export const retiredChoices = {tutorial, openedStories, has: (name: string): boolean => names.includes(name)};
