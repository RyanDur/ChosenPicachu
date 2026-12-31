import {landmarkMap} from './landmarkMap.ts';
import {ruleLocation} from './ruleLocation.ts';

const minifiedCss = (css: string): string => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};])\s*/g, '$1');

const byName = {'rule-location': ruleLocation, 'landmark-map': landmarkMap} as const;

export const practiceDrawings = {byName, minifiedCss};
