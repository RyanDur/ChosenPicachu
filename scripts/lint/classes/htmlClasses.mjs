const marker = '__htmlClass';

const isMarked = callee => callee.type === 'Identifier' && callee.name === marker;

const processor = {
  preprocess: text => [{
    text: text.split('\n').map(line => [...line.matchAll(/(?<![\w-])class="([^"]*)"/g)]
      .map(([, names]) => `${marker}(${JSON.stringify(names)});`).join(' ')).join('\n'),
    filename: 'classes.htmlclasses'
  }],
  postprocess: messages => messages.flat()
};

export const htmlClasses = {isMarked, processor};
