import {unions} from '@components/unions';
import {chartKinds} from '../chartKinds';
import {DeskNews} from './deskReport';

const of = (news: DeskNews): string => unions.caseOf(news, {
  removed: ({kind}): string => `${chartKinds.names[kind]} removed`,
  added: ({kind}): string => `${chartKinds.names[kind]} added`,
  moved: ({kind, landedAt, outOf}): string => `${chartKinds.names[kind]} moved to ${landedAt + 1} of ${outOf}`
});

export const deskReportWords = {of};
