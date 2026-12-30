/** @param {string} words */
const wears = words => `JSXAttribute[name.name="className"][value.value=/(^|\\s)(${words})(\\s|$)/]`;
const sampleInMonospacedPre = `JSXElement[openingElement.name.name="pre"]:has(JSXOpeningElement[name.name="pre"] > ${wears('monospaced|listing')}) > JSXElement > JSXOpeningElement`;

export const bareInlineCode = {
  selector: `JSXOpeningElement[name.name="code"]:not(${sampleInMonospacedPre}):not(:has(${wears('monospaced')}))`,
  message: 'Code wears monospaced, so it reads as code: in a sentence the code element wears it, and in a sample the pre around it wears listing, which is monospaced.'
};
