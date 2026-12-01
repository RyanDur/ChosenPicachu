import {Paths} from '@navigation';
import {useSearchParamsObject} from '@navigation/search-params';

export const useAddingPlace = (): string => `${Paths.users}${useSearchParamsObject({}).searchWithout(['id', 'mode'])}`;
