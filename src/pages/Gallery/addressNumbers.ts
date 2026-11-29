import {boundedNumberParam} from '@navigation/search-params';

export const addressNumbers = {page: boundedNumberParam(1, Infinity), size: boundedNumberParam(1, 100)};
