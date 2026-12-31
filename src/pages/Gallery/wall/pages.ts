import {Maybe, nothing, some} from '@ryandur/sand';
import {limits} from '@pages/Gallery/limits';
import {Pagination} from '@components/museums';

// a museum may serve fewer works than it counts (the V&A stops near 10,000)
const reachable = ({total, limit, totalPages}: Pagination): number => Math.min(total, totalPages * limit);

const of = (pagination: Maybe<Pagination>) => {
  const last = pagination.mBind(({totalPages}) => totalPages > 0 ? some(totalPages) : nothing());
  const lastFor = (size: number): number => pagination.map(reachable)
    .map(works => Math.max(Math.ceil(works / size), limits.firstPage))
    .orElse(limits.largestExactPage);
  return {
    lastOr: (page: number): number => last.orElse(page),
    whenCounted: <T>(draw: (totalPages: number) => T): T | null => last.map(draw).orNull(),
    lastFor,
    withinEnd: (page: number, size: number): number => Math.min(page, lastFor(size))
  };
};

export const pages = {of};
