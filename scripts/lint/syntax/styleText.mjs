/** @type {(text: string) => string} */
const withoutComments = text => text.replace(/\/\*[^]*?\*\//g, '');

export const styleText = {withoutComments};
