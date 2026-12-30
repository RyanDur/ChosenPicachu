import indexCss from '../../../../index.css?frame';
import {not} from '@ryandur/sand';

export type FrameStyleSheet = {name: string; css: string};

const styleSheets = import.meta.glob<string>('../../../../styles/*.css', {query: '?frame', import: 'default', eager: true});

const siteStyleSheet = (name: string): FrameStyleSheet => {
  const path = `../../../../styles/${name}`;
  if (not(path in styleSheets)) {
    throw new Error(`no style sheet named "${name}" in styles/`);
  }
  return {name, css: styleSheets[path]};
};

const manifest = [...indexCss.matchAll(/@import "styles\/(.+?)";/g)].map(([, name]) => name);

export const siteStyleSheets: FrameStyleSheet[] = [
  ...manifest.map(siteStyleSheet),
  {name: 'index.css', css: indexCss.replace(/@import "styles\/.+?";\n?/g, '')}
];
