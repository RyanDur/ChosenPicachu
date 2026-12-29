import {PartsGroup} from '../../PartsLayout';
import {zIndexParts} from './zIndexParts';

export const zIndexListed: readonly PartsGroup[] = zIndexParts.groups.map(({label, parts}) => ({
  label,
  entries: parts.map(part => ({to: zIndexParts.addressOf(part), ...zIndexParts.told(part), languages: []}))
}));
