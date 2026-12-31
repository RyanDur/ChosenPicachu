import stylelint from 'stylelint';

export const namedBreakpointsMessages = stylelint.utils.ruleMessages('chosen/named-breakpoints', {
  /**
   * @param {string} breakpoint
   * @param {string} inPx
   */
  emInContainer: (breakpoint, inPx) => `${breakpoint} is named for a media query, where em is the reader's text size; `
    + `a container query reads em at the container's own text size, so write it in px or rem, as ${inPx}`,
  /** @param {string} breakpoint */
  stray: breakpoint => `${breakpoint} is not a named breakpoint in spacing.css; name it there and add the name to widthNames, heightNames or heightInLinesNames in scripts/lint/media/breakpointNames.mjs, or list it as this sheet's own breakpoint`,
  /** @param {string} breakpoint */
  unused: breakpoint => `${breakpoint} is listed as this sheet's own breakpoint, and the sheet no longer breaks at it; take it off the list`,
  /** @param {string} sheet */
  gone: sheet => `${sheet} has its own breakpoints listed, and no such sheet exists; take its entry off the list`,
  /**
   * @param {string} name
   * @param {string} unit
   */
  undefinedBreakpoint: (name, unit) => `${name} is a named breakpoint this rule holds the sheets to, and spacing.css no longer defines it in ${unit}`,
  /** @param {string} feature */
  unreadable: feature => `${feature} is written in a way this rule can't read; write the breakpoint as (width <= N) or (height <= N)`,
  /**
   * @param {string} feature
   * @param {string} inEm
   */
  widthInPx: (feature, inEm) => `${feature} is in px, so a reader's larger text never moves it; write ${inEm}`,
  /**
   * @param {string} feature
   * @param {string} inEm
   * @param {string[]} listedInEm
   */
  ownWidthInPx: (feature, inEm, listedInEm) => `${feature} is in px, so a reader's larger text never moves it; write ${inEm}, `
    + `and list it as ${listedInEm.join(' and ')} in stylelint.config.cjs`,
  /** @param {string} feature */
  widthInCh: feature =>
    `${feature} is in ch, which changes with the font where em follows only the reader's text size; write it in em`,
  /**
   * @param {string} feature
   * @param {string} unit
   * @param {string} inPx
   */
  heightInTextSize: (feature, unit, inPx) =>
    `${feature} is in ${unit}, so a reader's larger text makes a tall window count as short; write ${inPx}`,
  noBreakpoints: () => 'spacing.css can\'t be found, so no breakpoint can be checked',
  /** @param {string} name */
  undefinedCustomMedia: name => `${name} is not a custom media spacing.css defines; define it there with @custom-media`,
  /** @param {string} name */
  writtenOut: name => `this query writes out ${name}, which spacing.css defines; write (${name}) in its place`,
  /** @param {string} name */
  definedElsewhere: name => `${name} is defined outside spacing.css; define a custom media only in spacing.css`
});
