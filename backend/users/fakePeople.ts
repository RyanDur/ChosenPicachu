import {fibs} from '@components/fibs';

const firstNames = ['Ada', 'Alan', 'Basil', 'Clara', 'Dora', 'Edsger', 'Elena', 'Felix', 'Grace', 'Hedy',
  'Igor', 'Iris', 'Jun', 'Kai', 'Lena', 'Marco', 'Nadia', 'Otto', 'Priya', 'Quinn',
  'Rosa', 'Sami', 'Tessa', 'Umar', 'Vera', 'Wren', 'Yuki', 'Zane'];

const lastNames = ['Alder', 'Barnes', 'Castell', 'Duarte', 'Egret', 'Fontaine', 'Grover', 'Hale', 'Ibarra', 'Jensen',
  'Katz', 'Lindgren', 'Mori', 'Novak', 'Okafor', 'Petrov', 'Quill', 'Reyes', 'Sato', 'Thorne',
  'Ueda', 'Vance', 'Whitfield', 'Ximenes', 'Young', 'Zeller'];

const cities = ['Ashford', 'Brookmere', 'Caldwell', 'Dunmore', 'Eastvale', 'Fernley', 'Graniteville', 'Harborton',
  'Inverness', 'Junction City', 'Kingsford', 'Lakewood', 'Maplewood', 'Northfield', 'Oakhurst', 'Pinecrest',
  'Quarry Bay', 'Ridgeline', 'Silverton', 'Thornbury', 'Umberland', 'Vista Grande', 'Westbrook', 'Yardley'];

const streets = ['Alder Lane', 'Birch Street', 'Cedar Avenue', 'Dogwood Drive', 'Elm Court', 'Foxglove Way',
  'Garnet Road', 'Hawthorn Place', 'Ironwood Trail', 'Juniper Boulevard', 'Kestrel Row', 'Laurel Crescent',
  'Magnolia Terrace', 'Nettle Path', 'Orchard Grove', 'Poplar Walk', 'Quince Street', 'Rowan Ridge',
  'Sycamore Close', 'Tamarack Bend', 'Vine Hollow', 'Willow Reach'];

const states = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS',
  'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY',
  'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'];

const draws = fibs.shared;

export const fakePeople = {
  firstName: draws.decked(firstNames),
  lastName: draws.decked(lastNames),
  emailOf: (firstName: string, lastName: string): string =>
    `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
  city: (): string => draws.pick(cities),
  streetName: (): string => draws.pick(streets),
  stateCode: (): string => draws.pick(states),
  zipCode: (): string => String(draws.numberBetween({min: 10000, max: 99999}))
};
