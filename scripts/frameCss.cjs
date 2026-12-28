const {browserslistToTargets, transform} = require('lightningcss');
const browserslist = require('browserslist');
const {customMedia} = require('./customMedia.mjs');

/**
 * A frame's style sheet does not pass through Vite's CSS pipeline, so its custom media is expanded and it is prefixed
 * for the site's browsers here.
 * @param {string} filename
 * @param {string} code
 * @returns {string}
 */
const forTheSiteBrowsers = (filename, code) =>
  transform({
    filename, code: Buffer.from(customMedia.expanded(filename, code)), targets: browserslistToTargets(browserslist())
  }).code.toString();

module.exports = {forTheSiteBrowsers};
