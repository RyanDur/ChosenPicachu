import {faker} from '@faker-js/faker';

export const suggestedTitles: string[] = faker.helpers.uniqueArray(() => faker.lorem.words(), 3);
