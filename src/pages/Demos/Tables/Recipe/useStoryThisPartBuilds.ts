import {ReactNode} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {useShownPart} from '../useShownPart';
import {useShownTutorial} from '../useShownTutorial';
import {tableTutorials} from '../tutorial-pages';
import {Example, TableStory, tableStories} from './table-stories';

const storyAt = (page: string): Maybe<TableStory> =>
  maybe(Object.entries(tableStories).find(([name]) => name === page)).map(([, story]) => story);

type StoryCardLanding = {id: string; tabIndex?: -1};

type StoryThisPartBuilds = {
  drawn: (draw: (story: TableStory) => ReactNode) => ReactNode;
  examplesDrawn: (draw: (examples: readonly Example[]) => ReactNode) => ReactNode;
  shownToTheTraderDrawn: (draw: (shown: string) => ReactNode) => ReactNode;
  landingOr: (madeHere: string) => StoryCardLanding;
};

export const useStoryThisPartBuilds = (): StoryThisPartBuilds => {
  const tutorial = useShownTutorial();
  const story = useShownPart().mBind(storyAt).or(() => tutorial.mBind(storyAt));
  return {
    drawn: draw => story.map(draw).orNull(),
    examplesDrawn: draw => story.mBind(({examples}) => maybe(examples)).map(draw).orNull(),
    shownToTheTraderDrawn: draw => story.mBind(({shownToTheTrader}) => maybe(shownToTheTrader)).map(draw).orNull(),
    landingOr: madeHere => tutorial.mBind(tableTutorials.storyIdOf)
      .map((id): StoryCardLanding => ({id, tabIndex: -1}))
      .orElse({id: madeHere})
  };
};
