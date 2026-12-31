import {not} from '@ryandur/sand';
import {typeScriptWords} from '../typeScriptWords';

const beforeValue = new RegExp(String.raw`(?:^|[([{=,:;?!&|+\-*/%<>~]|\.\.\.|(?<![.$\w])(?:${typeScriptWords.beforeValue.join('|')}))\s*$`);
const afterValue = /(?:\+\+|--|[\w)\]]!)\s*$/;
const beforeElement = /(?:^|\s|[>([{}=,:;?!&|+\-*/%])$/;
const elementOpening = /^<[A-Za-z][\w.:-]*(?:\s+[A-Za-z][\w-]*=|\s*\/>)/;
const typeParameters = /^<(?:(?:const|in|out)\s+)?(?:[A-Za-z_$][\w$]*(?:\s+extends\b|\s*,|\s*=)|[A-Z][\w$]*>\s*\()/;

const lineBefore = (text: string, at: number): string => text.slice(text.lastIndexOf('\n', at - 1) + 1, at);

const value = (text: string, at: number): boolean => beforeValue.test(lineBefore(text, at));

const regularExpression = (text: string, codeEnd: number): boolean =>
  value(text, codeEnd) && not(afterValue.test(lineBefore(text, codeEnd)));

const tag = (text: string, at: number): boolean => /^<[A-Za-z/>]/.test(text.slice(at, at + 2));

const element = (text: string, at: number): boolean => {
  if (not(tag(text, at))) return false;
  const ahead = text.slice(at);
  return ahead.startsWith('</') || elementOpening.test(ahead)
    || (beforeElement.test(lineBefore(text, at)) && not(typeParameters.test(ahead)));
};

export const canStart = {value, regularExpression, tag, element};
