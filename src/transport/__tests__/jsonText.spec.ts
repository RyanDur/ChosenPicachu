import * as schema from 'schemawax';
import {jsonText} from '..';

const named = jsonText.readBy(schema.object({required: {name: schema.string}}));

describe('reading JSON by a schema', () => {
  test('should read text of the schema’s shape', () => {
    expect(named('{"name":"Ada"}').orNull()).toEqual({name: 'Ada'});
  });

  test('should read nothing from text that is not JSON', () => {
    expect(named('{"name":"Ad').orNull()).toBeNull();
  });

  test('should read nothing from JSON of another shape', () => {
    expect(named('{"name":7}').orNull()).toBeNull();
  });
});
