import {http as handle, HttpResponse} from 'msw';
import {http, HTTPError} from '..';
import type {HTTPMethod} from '../http';
import {faker} from '@faker-js/faker';
import {asyncFailure, failure, Result, success} from '@ryandur/sand';
import {server} from '@__test_support/server';

const testObject = {foo: faker.lorem.words()};

describe('http', () => {
  const endpoint = `/${faker.lorem.word()}/${faker.lorem.word()}`;

  test('a get can ask the cache to stand in for the network', async () => {
    const asked: RequestCache[] = [];
    server.use(handle.get(endpoint, ({request}) => {
      asked.push(request.cache);
      return HttpResponse.json(testObject);
    }));

    await http.get(endpoint, {cache: 'force-cache'}).value;

    expect(asked).toEqual(['force-cache']);
  });

  test('a plain get leaves caching to the response headers', async () => {
    const asked: RequestCache[] = [];
    server.use(handle.get(endpoint, ({request}) => {
      asked.push(request.cache);
      return HttpResponse.json(testObject);
    }));

    await http.get(endpoint).value;

    expect(asked).toEqual(['default']);
  });

  test('a post carries the headers it is given', async () => {
    const asked: Headers[] = [];
    server.use(handle.post(endpoint, ({request}) => {
      asked.push(request.headers);
      return HttpResponse.json(testObject, {status: 200});
    }));

    await http.post(endpoint, testObject, {headers: {authorization: 'bearer token'}}).value;

    expect(asked.map(headers => headers.get('authorization'))).toEqual(['bearer token']);
  });

  test('a get carries the headers it is given', async () => {
    const asked: Headers[] = [];
    server.use(handle.get(endpoint, ({request}) => {
      asked.push(request.headers);
      return HttpResponse.json(testObject);
    }));

    await http.get(endpoint, {headers: {authorization: 'bearer token'}}).value;

    expect(asked.map(headers => headers.get('authorization'))).toEqual(['bearer token']);
  });

  test('a delete carries the headers it is given', async () => {
    const asked: Headers[] = [];
    server.use(handle.delete(endpoint, ({request}) => {
      asked.push(request.headers);
      return new HttpResponse(null, {status: 204});
    }));

    await http.delete(endpoint, {headers: {authorization: 'bearer token'}}).value;

    expect(asked.map(headers => headers.get('authorization'))).toEqual(['bearer token']);
  });

  const handlers = {
    GET: handle.get,
    POST: handle.post,
    PUT: handle.put,
    DELETE: handle.delete
  };

  const respondWith = (method: HTTPMethod, status: number, body: string | null = null) =>
    server.use(handlers[method](endpoint, () => new HttpResponse(body, {status})));

  const networkFailsFor = (method: HTTPMethod) =>
    server.use(handlers[method](endpoint, () => HttpResponse.error()));

  const outcomeOf = async <T>(request: Result.Async<T, HTTPError>): Promise<string> => (await request.value).inspect();

  describe('a get', () => {
    const sent = () => http.get(endpoint);

    test('gives back the body the server answered OK with', async () => {
      respondWith('GET', 200, JSON.stringify(testObject));

      expect(await sent().orNull()).toEqual(testObject);
    });

    test('fails as forbidden when the server refuses', async () => {
      respondWith('GET', 403, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.FORBIDDEN).inspect());
    });

    test('fails as unauthorized when the server does not know who asked', async () => {
      respondWith('GET', 401, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNAUTHORIZED).inspect());
    });

    test('fails as not found when the server has nothing at the address', async () => {
      respondWith('GET', 404, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NOT_FOUND).inspect());
    });

    test('fails as a network error when the network is down', async () => {
      networkFailsFor('GET');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });

    test('fails as a server error when the server breaks', async () => {
      respondWith('GET', 500, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.SERVER_ERROR).inspect());
    });

    test('fails as too many requests when the server asks for a wait', async () => {
      respondWith('GET', 429, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.TOO_MANY_REQUESTS).inspect());
    });

    test('fails as unknown when the server answers with a status it has no name for', async () => {
      respondWith('GET', 418);

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNKNOWN).inspect());
    });

    test('fails as a bad json body when the answer is not json', async () => {
      respondWith('GET', 200, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.JSON_BODY_ERROR).inspect());
    });
  });

  describe('a post', () => {
    const sent = () => http.post(endpoint, testObject);

    test('gives back the body the server answered OK with', async () => {
      respondWith('POST', 200, JSON.stringify(testObject));

      expect(await sent().orNull()).toEqual(testObject);
    });

    test('gives back the body the server answered created with', async () => {
      respondWith('POST', 201, JSON.stringify(testObject));

      expect(await sent().orNull()).toEqual(testObject);
    });

    test('fails as forbidden when the server refuses', async () => {
      respondWith('POST', 403, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.FORBIDDEN).inspect());
    });

    test('fails as unauthorized when the server does not know who asked', async () => {
      respondWith('POST', 401, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNAUTHORIZED).inspect());
    });

    test('fails as not found when the server has nothing at the address', async () => {
      respondWith('POST', 404, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NOT_FOUND).inspect());
    });

    test('fails as a network error when the network is down', async () => {
      networkFailsFor('POST');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });

    test('fails as a server error when the server breaks', async () => {
      respondWith('POST', 500, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.SERVER_ERROR).inspect());
    });

    test('fails as unknown when the server answers with a status it has no name for', async () => {
      respondWith('POST', 418);

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNKNOWN).inspect());
    });

    test('fails as a bad json body when the answer is not json', async () => {
      respondWith('POST', 201, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.JSON_BODY_ERROR).inspect());
    });
  });

  describe('a posted form', () => {
    const sent = () => http.postForm(endpoint, {code: 'a b&c', state: 'kept'});

    test('sends its fields as a form', async () => {
      const asked: {type: string | null; fields: [string, string][]}[] = [];
      server.use(handle.post(endpoint, async ({request}) => {
        asked.push({type: request.headers.get('content-type'), fields: [...new URLSearchParams(await request.text())]});
        return HttpResponse.json(testObject);
      }));

      await sent().value;

      expect(asked).toEqual([{
        type: 'application/x-www-form-urlencoded', fields: [['code', 'a b&c'], ['state', 'kept']]
      }]);
    });

    test('carries the headers it is given', async () => {
      const asked: (string | null)[] = [];
      server.use(handle.post(endpoint, ({request}) => {
        asked.push(request.headers.get('authorization'));
        return HttpResponse.json(testObject);
      }));

      await http.postForm(endpoint, {level: '3'}, {headers: {authorization: 'bearer token'}}).value;

      expect(asked).toEqual(['bearer token']);
    });

    test('gives back the body the server answered OK with', async () => {
      respondWith('POST', 200, JSON.stringify(testObject));

      expect(await sent().orNull()).toEqual(testObject);
    });

    test('fails as a bad request when the server turns the form down', async () => {
      respondWith('POST', 400, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.BAD_REQUEST).inspect());
    });

    test('fails as a network error when the network is down', async () => {
      networkFailsFor('POST');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });
  });

  describe('a get read by its lines', () => {
    const encoder = new TextEncoder();

    const answersInPieces = (pieces: readonly Uint8Array[], ended: 'closed' | 'broken' = 'closed') =>
      server.use(handle.get(endpoint, () => new HttpResponse(new ReadableStream<Uint8Array>({
        start: body => {
          pieces.forEach(piece => body.enqueue(piece));
          if (ended === 'closed') body.close();
        },
        pull: body => body.error(new Error('the line went dead'))
      }))));

    const linesHeard = async () => {
      const heard: string[] = [];
      const outcome = await outcomeOf(http.lines(endpoint, line => void heard.push(line)));
      return {heard, outcome};
    };

    test('hands over each line, however the body was cut up', async () => {
      answersInPieces(['{"one":', '1}\n{"two"', ':2}\n'].map(piece => encoder.encode(piece)));

      expect((await linesHeard()).heard).toEqual(['{"one":1}', '{"two":2}']);
    });

    test('hands over a letter that arrives in two pieces whole', async () => {
      const bytes = encoder.encode('né\n');
      answersInPieces([bytes.slice(0, 2), bytes.slice(2)]);

      expect((await linesHeard()).heard).toEqual(['né']);
    });

    test('hands over an empty line', async () => {
      answersInPieces([encoder.encode('\n')]);

      expect((await linesHeard()).heard).toEqual(['']);
    });

    test('hands over a last line that nothing ends', async () => {
      answersInPieces([encoder.encode('one\ntwo')]);

      expect((await linesHeard()).heard).toEqual(['one', 'two']);
    });

    test('succeeds when the server closes the body', async () => {
      answersInPieces([encoder.encode('one\n')]);

      expect((await linesHeard()).outcome).toEqual(success(undefined).inspect());
    });

    test('fails as a network error when the body breaks off', async () => {
      answersInPieces([encoder.encode('one\n')], 'broken');

      expect((await linesHeard()).outcome).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });

    test('carries the headers it is given', async () => {
      const asked: (string | null)[] = [];
      server.use(handle.get(endpoint, ({request}) => {
        asked.push(request.headers.get('authorization'));
        return new HttpResponse('');
      }));

      await http.lines(endpoint, () => undefined, {headers: {authorization: 'bearer token'}}).value;

      expect(asked).toEqual(['bearer token']);
    });

    test('fails as unauthorized when the server does not know who asked', async () => {
      respondWith('GET', 401);

      expect((await linesHeard()).outcome).toEqual(failure(HTTPError.UNAUTHORIZED).inspect());
    });
  });

  describe('a posted form answered line by line', () => {
    const encoder = new TextEncoder();

    const postedTo = (fields: Record<string, string> = {}) => http.postFormForLines(endpoint, fields);

    const answersWithABody = () => {
      const bodies: ReadableStreamDefaultController<Uint8Array>[] = [];
      server.use(handle.post(endpoint, () => new HttpResponse(new ReadableStream<Uint8Array>({
        start: body => void bodies.push(body)
      }))));
      return {
        sends: (text: string) => bodies.forEach(body => body.enqueue(encoder.encode(text))),
        closes: () => bodies.forEach(body => body.close()),
        breaks: () => bodies.forEach(body => body.error(new Error('the line went dead')))
      };
    };

    const heardFrom = (): {heard: string[]; hear: (line: string) => void} => {
      const heard: string[] = [];
      return {heard, hear: line => void heard.push(line)};
    };

    test('sends its fields as a form, with the headers it is given', async () => {
      const asked: {token: string | null; fields: [string, string][]}[] = [];
      server.use(handle.post(endpoint, async ({request}) => {
        asked.push({
          token: request.headers.get('authorization'), fields: [...new URLSearchParams(await request.text())]
        });
        return new HttpResponse('');
      }));

      await http.postFormForLines(endpoint, {rated: 'false'}, {headers: {authorization: 'bearer token'}}).value;

      expect(asked).toEqual([{token: 'bearer token', fields: [['rated', 'false']]}]);
    });

    test('succeeds once the server starts to answer, while the body is still open', async () => {
      const body = answersWithABody();

      expect((await postedTo().value).either(() => 'answering', error => error)).toBe('answering');
      body.closes();
    });

    test('hands over each line as it comes', async () => {
      const body = answersWithABody();
      const {heard, hear} = heardFrom();
      const answered = await postedTo().value;
      const answer = answered.either(read => read(hear), asyncFailure<HTTPError, void>);
      body.sends('one\n');
      await vi.waitFor(() => expect(heard).toEqual(['one']));

      body.sends('two\n');
      body.closes();

      expect(await outcomeOf(answer)).toEqual(success(undefined).inspect());
      expect(heard).toEqual(['one', 'two']);
    });

    test('fails as a network error when the body breaks off', async () => {
      const body = answersWithABody();
      const answer = postedTo().mBind(read => {
        body.breaks();
        return read(() => undefined);
      });

      expect(await outcomeOf(answer)).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });

    test('fails as a bad request when the server turns the form down', async () => {
      respondWith('POST', 400, JSON.stringify(testObject));

      expect(await outcomeOf(postedTo())).toEqual(failure(HTTPError.BAD_REQUEST).inspect());
    });

    test('fails as a network error when the network is down', async () => {
      networkFailsFor('POST');

      expect(await outcomeOf(postedTo())).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });
  });

  describe('a put', () => {
    const sent = () => http.put(endpoint, testObject);

    test('gives back nothing when the server answers with no content', async () => {
      respondWith('PUT', 204, null);

      expect(await sent().map(answered => answered.orElse('no body')).orNull()).toEqual('no body');
    });

    test('gives back the body the server answered created with', async () => {
      respondWith('PUT', 201, JSON.stringify(testObject));

      expect(await sent().map(answered => answered.orElse('no body')).orNull()).toEqual(testObject);
    });

    test('gives back nothing when the server answers created with a null body', async () => {
      respondWith('PUT', 201, 'null');

      expect(await sent().map(answered => answered.orElse('no body')).orNull()).toEqual('no body');
    });

    test('fails as forbidden when the server refuses', async () => {
      respondWith('PUT', 403, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.FORBIDDEN).inspect());
    });

    test('fails as unauthorized when the server does not know who asked', async () => {
      respondWith('PUT', 401, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNAUTHORIZED).inspect());
    });

    test('fails as not found when the server has nothing at the address', async () => {
      respondWith('PUT', 404, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NOT_FOUND).inspect());
    });

    test('fails as a network error when the network is down', async () => {
      networkFailsFor('PUT');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });

    test('fails as a server error when the server breaks', async () => {
      respondWith('PUT', 500, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.SERVER_ERROR).inspect());
    });

    test('fails as unknown when the server answers with a status it has no name for', async () => {
      respondWith('PUT', 418);

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNKNOWN).inspect());
    });

    test('fails as a bad json body when the answer is not json', async () => {
      respondWith('PUT', 201, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.JSON_BODY_ERROR).inspect());
    });
  });

  describe('a delete', () => {
    const sent = () => http.delete(endpoint);

    test('gives back nothing when the server answers with no content', async () => {
      respondWith('DELETE', 204, null);

      expect(await sent().map(answered => answered.orElse('no body')).orNull()).toEqual('no body');
    });

    test('fails as forbidden when the server refuses', async () => {
      respondWith('DELETE', 403, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.FORBIDDEN).inspect());
    });

    test('fails as unauthorized when the server does not know who asked', async () => {
      respondWith('DELETE', 401, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNAUTHORIZED).inspect());
    });

    test('fails as not found when the server has nothing at the address', async () => {
      respondWith('DELETE', 404, JSON.stringify(testObject));

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NOT_FOUND).inspect());
    });

    test('fails as a network error when the network is down', async () => {
      networkFailsFor('DELETE');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.NETWORK_ERROR).inspect());
    });

    test('fails as a server error when the server breaks', async () => {
      respondWith('DELETE', 500, '');

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.SERVER_ERROR).inspect());
    });

    test('fails as unknown when the server answers with a status it has no name for', async () => {
      respondWith('DELETE', 418);

      expect(await outcomeOf(sent())).toEqual(failure(HTTPError.UNKNOWN).inspect());
    });
  });
});
