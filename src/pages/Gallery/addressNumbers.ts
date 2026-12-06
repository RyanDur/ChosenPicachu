import {bounded} from '@navigation/search-params/bounded';
import {limits} from '@pages/Gallery/limits';

export const addressNumbers = {
  page: bounded.addressNumber(limits.firstPage, limits.largestExactPage),
  size: bounded.addressNumber(limits.fewestPerPage, limits.mostPerPage)
};
