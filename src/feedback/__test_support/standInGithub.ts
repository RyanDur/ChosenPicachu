import {http, HttpResponse} from 'msw';
import {onTestFinished} from 'vitest';
import {server} from '@__test_support/server';

const findsNoThread = () =>
  server.use(http.post('https://api.github.com/graphql', () => HttpResponse.json({data: {search: {nodes: []}}})));

export const standInGithub = {
  findsNoThread,
  tellsWhenItFindsNoThread: (): {answered: Promise<void>} => {
    let noted: () => void = () => undefined;
    const answered = new Promise<void>(resolve => {
      noted = resolve;
    });
    server.events.on('response:mocked', noted);
    onTestFinished(() => {
      server.events.removeListener('response:mocked', noted);
    });
    findsNoThread();
    return {answered};
  },
  takesOneNote: () => {
    const notes: string[] = [];
    server.use(http.post('https://api.github.com/graphql', async ({request}) => {
      const asked = await request.text();
      if (asked.includes('search')) {
        return HttpResponse.json({data: {search: {nodes: []}}});
      }
      notes.push(asked);
      return notes.length === 1
        ? HttpResponse.json({data: {createDiscussion: {discussion: {id: 'D_9', url: 'https://github.test/discussions/9'}}}})
        : HttpResponse.json({message: 'Bad credentials'}, {status: 401});
    }));
  },
  holdsItsAnswer: () => {
    let reply: (accepted: boolean) => void = () => undefined;
    const held = new Promise<boolean>(resolve => {
      reply = resolve;
    });
    const notes: string[] = [];
    server.use(http.post('https://api.github.com/graphql', async ({request}) => {
      const asked = await request.text();
      if (asked.includes('search')) {
        return HttpResponse.json({data: {search: {nodes: []}}});
      }
      notes.push(asked);
      return await held
        ? HttpResponse.json({data: {createDiscussion: {discussion: {id: 'D_9', url: 'https://github.test/discussions/9'}}}})
        : HttpResponse.json({message: 'Bad credentials'}, {status: 401});
    }));
    return {notes, answers: () => reply(true), refuses: () => reply(false)};
  },
  losesThePageThread: () =>
    server.use(http.post('https://api.github.com/graphql', async ({request}) => {
      const asked = await request.text();
      if (asked.includes('search')) {
        return HttpResponse.json({data: {search: {nodes: [{id: 'D_7', url: 'https://github.test/discussions/7', title: 'Feedback: Home (/)'}]}}});
      }
      if (asked.includes('addDiscussionComment')) {
        return HttpResponse.json({data: null, errors: [{type: 'NOT_FOUND', message: 'Could not resolve to a node with the global id of \'D_7\''}]});
      }
      return HttpResponse.json({data: {createDiscussion: {discussion: {id: 'D_8', url: 'https://github.test/discussions/8'}}}});
    })),
  hasAThread: (title: string) =>
    server.use(http.post('https://api.github.com/graphql', () =>
      HttpResponse.json({data: {search: {nodes: [{id: 'D_9', url: 'https://github.test/discussions/9', title}]}}})))
};
