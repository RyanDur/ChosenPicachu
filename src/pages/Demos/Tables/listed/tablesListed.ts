import {PartsGroup, PartsEntry} from '../../partsListed';
import {TablePart, tableParts} from '../partPages';
import {tableTutorials} from '../tutorialPages';

const entryOf = (part: TablePart): PartsEntry =>
  ({to: tableParts.addressOf(part), ...tableParts.told(part), languages: []});

export const tablesListed: readonly PartsGroup[] = [
  {
    label: 'What the trader asked for',
    entries: tableParts.askedFor.map(entryOf)
  },
  {
    label: 'Build it, one story to a part',
    entries: [
      ...tableParts.stories.map(entryOf),
      ...tableTutorials.all().map(tutorial => ({
        to: tableTutorials.addressOf(tutorial),
        name: tableTutorials.nameOf(tutorial),
        says: tableTutorials.saysOf(tutorial),
        languages: []
      }))
    ]
  }
];
