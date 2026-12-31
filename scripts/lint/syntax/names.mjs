/** @type {(name: string) => boolean} */
const isPascalCase = name => /^[A-Z]/.test(name);

export const names = {isPascalCase};
