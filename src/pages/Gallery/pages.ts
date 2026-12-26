import {Maybe, nothing, some} from '@ryandur/sand';
import {limits} from '@pages/Gallery/limits';
import {Pagination} from '@pages/Gallery/museums';

// a museum may serve fewer works than it counts (the V&A stops near 10,000)
const reachable = ({total, limit, totalPages}: Pagination): number => Math.min(total, totalPages * limit);

const last = (pagination: Maybe<Pagination>): Maybe<number> =>
  pagination.mBind(({totalPages}) => totalPages > 0 ? some(totalPages) : nothing());

const lastFor = (size: number, pagination: Maybe<Pagination>): number => pagination.map(reachable)
  .map(works => Math.max(Math.ceil(works / size), limits.firstPage))
  .orElse(limits.largestExactPage);

export const pages = {
  last,
  counted: (pagination: Maybe<Pagination>) => ({
    when: <T>(drawn: (totalPages: number) => T): T | null => last(pagination).map(drawn).orNull()
  }),
  lastFor,
  withinTheEnd: (page: number, size: number, pagination: Maybe<Pagination>): number =>
    Math.min(page, lastFor(size, pagination))
};
