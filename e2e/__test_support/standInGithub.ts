import type {Page, Route} from '@playwright/test';
import * as schema from 'schemawax';

type AnswerTiming = {answersOnce?: Promise<unknown>};

export type Posted = {query: string; variables: Record<string, string>};

const postedShape = schema.object({required: {query: schema.unknown, variables: schema.record(schema.unknown)}});

const answers = async (page: Page, {answersOnce}: AnswerTiming = {}): Promise<Posted[]> => {
  const posted: Posted[] = [];
  await page.route('**/feedback-graphql', async (route: Route) => {
    const {query, variables} = postedShape.forceDecode(route.request().postDataJSON());
    const question: Posted = {
      query: String(query),
      variables: Object.fromEntries(Object.entries(variables).map(([key, value]) => [key, String(value)]))
    };
    if (question.query.includes('search')) {
      await route.fallback();
      return;
    }
    posted.push(question);
    await answersOnce;
    await route.fulfill({json: {data: {createDiscussion: {discussion: {id: 'D_9', url: 'https://github.com/RyanDur/ChosenPicachu/discussions/9'}}, addDiscussionComment: {comment: {url: 'x'}}}}});
  });
  return posted;
};

export const standInGithub = {answers};
