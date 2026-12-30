import {PartsIndex, PartsEntry} from '../../PartsLayout';
import {TablePart, tableParts} from './tableParts';
import {tableTutorials} from './tableTutorials';

const entryOf = (part: TablePart): PartsEntry =>
  ({to: tableParts.addressOf(part), ...tableParts.overviewOf(part), languages: []});

export const tablesPartsIndex: PartsIndex = [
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
