import {bounded} from '@navigation/search-params/bounded';
import {limits} from '@pages/Gallery/limits';

export const addressNumbers = {
  page: bounded.addressNumber(1, Infinity),
  size: bounded.addressNumber(limits.fewestPerPage, limits.mostPerPage)
};
