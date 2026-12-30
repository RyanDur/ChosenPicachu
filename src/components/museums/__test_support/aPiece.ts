import {faker} from '@faker-js/faker';
import {Art} from '@components/museums/answers';

export const aPiece = (): Art => ({
  id: faker.lorem.word(),
  title: faker.lorem.words(),
  picture: {src: faker.image.url()},
  altText: faker.lorem.sentence(),
  artistInfo: faker.lorem.sentence()
});
