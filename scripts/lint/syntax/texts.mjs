const holds = ({type, value}) => type === 'Literal' && typeof value === 'string';

/** @param {string} text */
const words = text => text.split(/\s+/).filter(Boolean);

export const texts = {holds, words};
