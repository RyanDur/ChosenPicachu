import {boundedNumber} from '@navigation/searchParams/boundedNumber';
import {limits} from '@pages/Gallery/limits';

export const addressNumbers = {
  page: boundedNumber.between(limits.firstPage, limits.largestExactPage),
  size: boundedNumber.between(limits.fewestPerPage, limits.mostPerPage)
};
