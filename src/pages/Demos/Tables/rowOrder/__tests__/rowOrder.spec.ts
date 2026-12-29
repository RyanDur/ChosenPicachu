import {rowOrder} from '../rowOrder';

describe('the order of the rows, as the address holds it', () => {
  test('should read the five rows in the order the reader gave them', () => {
    expect(rowOrder.decoder.decode('session,minute,five-minutes,fifteen-minutes,hour'))
      .toBe('session,minute,five-minutes,fifteen-minutes,hour');
  });

  test('should refuse a list with a row missing', () => {
    expect(rowOrder.decoder.decode('session,minute,five-minutes,fifteen-minutes')).toBeNull();
  });

  test('should refuse a list with a row named twice', () => {
    expect(rowOrder.decoder.decode('session,minute,five-minutes,fifteen-minutes,minute')).toBeNull();
  });

  test('should refuse a list with a row the table does not have', () => {
    expect(rowOrder.decoder.decode('session,minute,five-minutes,fifteen-minutes,day')).toBeNull();
  });
});

describe('the table’s rows and the order the address holds', () => {
  test('should give the reader’s order a search holds among its other choices', () => {
    expect(rowOrder.readFrom('?demos-world=vanilla&demos-rows=session,minute,five-minutes,fifteen-minutes,hour'))
      .toEqual(['session', 'minute', 'five-minutes', 'fifteen-minutes', 'hour']);
  });

  test('should give the lookbacks’ own order when a search holds none', () => {
    expect(rowOrder.readFrom('?demos-world=vanilla'))
      .toEqual(['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session']);
  });

  test('should give the lookbacks’ own order when a search holds an order the address refuses', () => {
    expect(rowOrder.readFrom('?demos-rows=session,session,five-minutes,fifteen-minutes,hour'))
      .toEqual(['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session']);
  });

  test('should write the rows in the table’s order', () => {
    expect(rowOrder.writtenFrom(['hour', 'minute', 'five-minutes', 'fifteen-minutes', 'session']))
      .toBe('hour,minute,five-minutes,fifteen-minutes,session');
  });
});
