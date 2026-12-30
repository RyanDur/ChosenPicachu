import {ListedParts} from '../../PartsLayout';
import {zIndexParts} from './zIndexParts';

export const zIndexListed: ListedParts = zIndexParts.groups.map(({label, parts}) => ({
  label,
  entries: parts.map(part => ({to: zIndexParts.addressOf(part), ...zIndexParts.overviewOf(part), languages: []}))
}));
