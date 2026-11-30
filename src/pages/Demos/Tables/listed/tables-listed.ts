import {PartsGroup, PartsEntry} from '../../parts-listed';
import {TablePart, tableParts} from '../part-pages';
import {tableTutorials} from '../tutorial-pages';

const entryOf = (part: TablePart): PartsEntry => ({to: tableParts.addressOf(part), ...tableParts.told(part)});

export const tablesListed: readonly PartsGroup[] = [
  {
    label: 'What the trader asked for',
    entries: tableParts.askedFor.map(entryOf)
  },
  {
    label: 'Build it, one story to a part',
    entries: [
      ...tableParts.storyParts.map(entryOf),
      ...tableTutorials.all().map(tutorial => ({
        to: tableTutorials.addressOf(tutorial),
        name: tableTutorials.nameOf(tutorial),
        minutes: tableTutorials.minutesOf(tutorial),
        says: tableTutorials.saysOf(tutorial)
      }))
    ]
  }
];
