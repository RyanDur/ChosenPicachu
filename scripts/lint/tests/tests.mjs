import {devicesAreProjects} from './devicesAreProjects.mjs';
import {noDoubleOfOurs} from './noDoubleOfOurs.mjs';
import {noSkips} from './noSkips.mjs';
import {parameterizedForDrift} from './parameterizedForDrift.mjs';
import {tagsNameRun} from './tagsNameRun.mjs';
import {throughPageObjects} from './throughPageObjects.mjs';

export const tests = {
  rules: {
    'no-double-of-ours': noDoubleOfOurs,
    'parameterized-for-drift': parameterizedForDrift,
    'devices-are-projects': devicesAreProjects,
    'tags-name-a-run': tagsNameRun,
    'no-skips': noSkips,
    'through-page-objects': throughPageObjects
  }
};
