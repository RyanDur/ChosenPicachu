import {listingBuilder} from '../listingBuilder';

test("the Record's description names a count of a hundred or more in numerals", () => {
  expect(listingBuilder.ofRecord(100).description).toContain('in 100 moments');
});
