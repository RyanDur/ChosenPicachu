import {join} from 'node:path';

import postcssGlobalData from '@csstools/postcss-global-data';
import postcss from 'postcss';
import postcssCustomMedia from 'postcss-custom-media';

const definedIn = join(import.meta.dirname, '..', 'src', 'styles', 'spacing.css');

/**
 * No browser reads @custom-media yet, so a sheet's custom media is expanded from spacing.css before it is served.
 * @returns {import('postcss').AcceptedPlugin[]}
 */
const plugins = () => [postcssGlobalData({files: [definedIn]}), postcssCustomMedia()];

/**
 * @param {string} filename
 * @param {string} code
 * @returns {string}
 */
const expanded = (filename, code) => postcss(plugins()).process(code, {from: filename}).css;

export const customMedia = {plugins, expanded, definedIn};
