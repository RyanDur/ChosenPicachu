import {failure, success} from '@ryandur/sand';
import {bodyLines, HTTPError} from '..';

describe('the lines of a body', () => {
  const encoder = new TextEncoder();

  const cutInto = (pieces: readonly Uint8Array<ArrayBuffer>[]) => new ReadableStream<Uint8Array<ArrayBuffer>>({
    start: body => {
      pieces.forEach(piece => body.enqueue(piece));
      body.close();
    }
  });

  const reading = (body: ReadableStream<Uint8Array<ArrayBuffer>> | null) => {
    const taken: string[] = [];
    const ended = bodyLines.each(line => void taken.push(line))(body);
    return {taken, outcome: async () => (await ended.value).inspect()};
  };

  const allOf = async (body: ReadableStream<Uint8Array<ArrayBuffer>>): Promise<readonly string[]> => {
    const {taken, outcome} = reading(body);
    await outcome();
    return taken;
  };

  const openBody = () => {
    const open: ReadableStreamDefaultController<Uint8Array<ArrayBuffer>>[] = [];
    return {
      body: new ReadableStream<Uint8Array<ArrayBuffer>>({start: controller => void open.push(controller)}),
      sends: (text: string) => open.forEach(body => body.enqueue(encoder.encode(text))),
      closes: () => open.forEach(body => body.close()),
      breaks: () => open.forEach(body => body.error(new Error('the line went dead')))
    };
  };

  test('are whole, however the body was cut up', async () => {
    const pieces = ['{"one":', '1}\n{"two"', ':2}\n'].map(piece => encoder.encode(piece));

    expect(await allOf(cutInto(pieces))).toEqual(['{"one":1}', '{"two":2}']);
  });

  test('keep a letter that arrives in two pieces whole', async () => {
    const bytes = encoder.encode('né\n');

    expect(await allOf(cutInto([bytes.slice(0, 2), bytes.slice(2)]))).toEqual(['né']);
  });

  test('include an empty one', async () => {
    expect(await allOf(cutInto([encoder.encode('\n')]))).toEqual(['']);
  });

  test('include a last one that nothing ends', async () => {
    expect(await allOf(cutInto([encoder.encode('one\ntwo')]))).toEqual(['one', 'two']);
  });

  test('are handed over as each arrives, while the body is still open', async () => {
    const {body, sends, closes} = openBody();
    const {taken, outcome} = reading(body);
    sends('one\n');
    await vi.waitFor(() => expect(taken).toEqual(['one']));

    sends('two\n');
    closes();

    expect(await outcome()).toEqual(success(undefined).inspect());
    expect(taken).toEqual(['one', 'two']);
  });

  test('that arrived before the body broke off are handed over, and the reading fails as a network error', async () => {
    const {body, sends, breaks} = openBody();
    const {taken, outcome} = reading(body);
    sends('one\ntwo\n');
    await vi.waitFor(() => expect(taken).toEqual(['one', 'two']));

    breaks();

    expect(await outcome()).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    expect(taken).toEqual(['one', 'two']);
  });

  test('are none when the answer has no body', async () => {
    const {taken, outcome} = reading(null);

    expect(await outcome()).toEqual(success(undefined).inspect());
    expect(taken).toEqual([]);
  });
});
