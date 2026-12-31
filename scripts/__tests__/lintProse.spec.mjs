import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {prose} from '../lint/prose/index.mjs';

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}}
}});

const long = 'words '.repeat(17).trim();
const half = 'words '.repeat(10).trim();
const page = `/${'x'.repeat(60)}`;

tester.run('breaks-between-words', prose.rules['breaks-between-words'], {
  valid: [
    {name: 'should accept prose that breaks between two words', code: 'const said = <p>\n  read the record\n  first, then <a href="/">the rest</a>\n</p>;'},
    {name: 'should accept a word beside a self-closing element, which shows no words of its own', code: 'const said = <label>\n  <input type="checkbox"/>\n  Card one has z-index: 1\n</label>;'},
    {name: 'should accept a word ending the line before a self-closing element', code: 'const header = <th>\n  trades\n  <SortMenu/>\n</th>;'},
    {name: 'should accept punctuation that starts the line after an element', code: 'const said = <p>\n  read the <a href="/">record</a>\n  , then the rest\n</p>;'},
    {name: 'should accept an opening quotation mark that ends the line before an element', code: 'const said = <p>\n  read “\n  <a href="/">the record</a>”\n</p>;'},
    {name: 'should accept a space held mid-line', code: 'const said = <p>\n  read the{\' \'}<a href="/">record</a>\n</p>;'},
    {name: 'should accept a line break held at a line\'s end, which a code sample keeps', code: 'const sample = <span>\n  x =&gt;{\'\\n\'}\n</span>;'},
    {name: 'should accept a space after an expression that ends a line', code: 'const said = <p>\n  {count} <b>one</b>\n</p>;'},
    {name: 'should leave a space held as an attribute value alone', code: 'export const said = <abbr title={\' \'}\n  className="term"/>;'},
    {name: 'should accept an expression on its own line before a closing tag with nothing after the tag', code: 'const said = <p>\n  {count}\n</p>;'},
    {name: 'should accept a break after an opening tag, which JSX drops', code: 'const said = <p>\n  read <a href="/">\n    {n} part</a> on\n</p>;'},
    {name: 'should accept an inline element that closes on its own line at the end of its block', code: 'const said = <p>\n  read <a href="/">part {n}\n  </a>\n</p>;'},
    {name: 'should accept a closing break in an element whose words start on their own line, as a block of links does', code: 'const nav = <nav>\n  <a href="/">\n    <span>first</span>\n  </a> <a href="/">\n    <span>last</span>\n  </a>\n</nav>;'},
    {name: 'should accept a closing break in an element passed as a prop', code: 'const said = <p>\n  <Tip tip={<b>a\n  </b>}>see this</Tip>\n</p>;'},
    {name: 'should accept a closing break in an element a render prop returns', code: 'const said = <p>\n  <Tip render={() => <a>x\n  </a>}>see this</Tip>\n</p>;'},
    {name: 'should accept a closing break when only a comment follows the element', code: 'const said = <p>\n  in <a href="/">part\n  </a>{/* note */}\n</p>;'}
  ],
  invalid: [
    {
      name: 'should refuse a break between an expression and a closing tag when the prose carries on after the tag',
      code: 'const said = <p>\n  in <a href="/">part {n}\n  </a> carry a volume\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a break between an element and a closing tag when the prose carries on after the tag',
      code: 'const said = <p>\n  in <a href="/">part <b>three</b>\n  </a> carry a volume\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a word that starts the line after a self-closing component, which writes words of its own',
      code: 'const said = <p>\n  what <PartLink part="x"/>\n  give: a z-index\n</p>;',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should refuse a word that starts the line after an element, since the break drops the space before it',
      code: 'const said = <p>\n  the rule’s <a href="/">selector</a>\n  that matches\n</p>;',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should refuse a word after an element inside a fragment held in an object',
      code: 'const facts = {sideways: <>the rule’s <a href="/">selector</a>\n    that matches</>};',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should refuse a word that ends the line before an element, since the break drops the space after it',
      code: 'const said = <p>\n  read the\n  <a href="/">record</a> first\n</p>;',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should refuse a sentence that ends the line before an element, since the break drops the space after its full stop',
      code: 'const said = <p>\n  read the record.\n  <a href="/">The rest</a> comes later\n</p>;',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should refuse a mark that follows one element and ends the line before the next',
      code: 'const said = <p>\n  read the <a href="/">record</a>,\n  <a href="/">the rest</a> comes later\n</p>;',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should refuse an opening bracket that starts the line after an element, since the break drops the space before it',
      code: 'const said = <p>\n  read the <a href="/">record</a>\n  (the first one)\n</p>;',
      output: null,
      errors: [{messageId: 'joined'}]
    },
    {
      name: 'should join an element up onto the line where it fits',
      code: 'const said = <p>\n  read the{\' \'}\n  <a href="/">record</a> first\n</p>;',
      output: 'const said = <p>\n  read the <a href="/">record</a> first\n</p>;',
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should join two elements onto one line where they fit',
      code: 'const said = <p>\n  <cite>Weaving the Web</cite>{\' \'}\n  <a href="/">read it</a>\n</p>;',
      output: 'const said = <p>\n  <cite>Weaving the Web</cite> <a href="/">read it</a>\n</p>;',
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should carry the word before the break down at the prose\'s indent when the join runs long',
      code: `const said = <p>\n    ${long} the{' '}\n  <b>${long}</b>\n</p>;`,
      output: `const said = <p>\n    ${long}\n    the <b>${long}</b>\n</p>;`,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should carry the word after the break up when the join runs long and the word before it cannot move',
      code: `const said = <p>\n  <b>${long}</b>.{' '}\n  says, ${long}\n</p>;`,
      output: `const said = <p>\n  <b>${long}</b>. says,\n  ${long}\n</p>;`,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should leave the break to a person when no move fits',
      code: `const said = <p>\n  <b>${long} ${long}</b>{' '}\n  <i>${long} ${long}</i>\n</p>;`,
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should not carry a word down when an element would end the line it leaves',
      code: `const said = <p>\n  ${long} <b>bold</b> the{' '}\n  <i>${long}</i>\n</p>;`,
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should not carry a word up when an element would start the line it leaves',
      code: `const said = <p>\n  <b>${long}</b>{' '}\n  says <i>${long}</i>\n</p>;`,
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should leave a space held on a line of its own to a person',
      code: 'const said = <p>\n  read the\n  {\' \'}\n  <a href="/">record</a>\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should leave a space held at the start of a line of words to a person',
      code: 'const said = <p>\n  <code>read</code>\n  {\' \'}holds a name\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should leave a space held on its own line after an element to a person',
      code: 'const said = <p>\n  <code className="monospaced">read</code>\n  {\' \'}\n  read read\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should join across a blank line to the next line with content',
      code: 'const said = <p>\n  read the{\' \'}\n\n  <b>record</b>\n</p>;',
      output: 'const said = <p>\n  read the <b>record</b>\n</p>;',
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should not count the next line\'s own space as a string that lets the join run long',
      code: `const said = <p>\n  ${long} the{' '}\n  <b>${long}</b>{' '}\n  <i>${long}</i>\n</p>;`,
      output: `const said = <p>\n  ${long}\n  the <b>${long}</b>{' '}\n  <i>${long}</i>\n</p>;`,
      errors: [{messageId: 'beside'}, {messageId: 'beside'}]
    },
    {
      name: 'should carry a word within 120 columns before joining a line that only a string lets run long',
      code: `const said = <p>\n  <b title="lead">bold</b> ${half} the{' '}\n  <i>${half}</i>\n</p>;`,
      output: `const said = <p>\n  <b title="lead">bold</b> ${half}\n  the <i>${half}</i>\n</p>;`,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should join a line that only a string lets run long when no move fits within 120 columns',
      code: `const said = <p>\n  <a href="/record">${long}</a>{' '}\n  <i>${long}</i>\n</p>;`,
      output: `const said = <p>\n  <a href="/record">${long}</a> <i>${long}</i>\n</p>;`,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should carry a word down from a line a string already runs past 120, since that line only shortens',
      code: `const said = <p>\n  <a href="${page}">x</a> ${half} the{' '}\n  <i>${half}</i>\n</p>;`,
      output: `const said = <p>\n  <a href="${page}">x</a> ${half}\n  the <i>${half}</i>\n</p>;`,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a word right before a closing tag that sits on the next line when the prose carries on',
      code: 'const said = <p>\n  in <a href="/">part\n  </a> carry a volume\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break when the prose carries on through an expression',
      code: 'const said = <p>\n  in <a href="/">part {n}\n  </a>{m} carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break when the prose carries on through an element',
      code: 'const said = <p>\n  in <a href="/">part {n}\n  </a><b>x</b> carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break when the prose carries on through a space and an expression',
      code: 'const said = <p>\n  in <a href="/">part {n}\n  </a> {m} carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break when the prose carries on through a space and an element',
      code: 'const said = <p>\n  in <a href="/">part {n}\n  </a> <b>x</b> carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should report both a closing break and a word joined to the element before it in the same text',
      code: 'const said = <p>\n  in <a href="/">part <b>x</b>\n  word\n  </a> carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}, {messageId: 'joined'}]
    },
    {
      name: 'should refuse a closing break in an element nested inside another when the prose carries on after the outer one',
      code: 'const said = <p>\n  in <a href="/"><b>part\n  </b>\n  </a> carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}, {messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break in an element written inside an expression when the prose carries on after it',
      code: 'const said = <p>\n  in {on && <a href="/">part\n  </a>} carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break in a file written with CRLF',
      code: 'const said = <p>\r\n  in <a href="/">part\r\n  </a> carry\r\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break that a space written as an entity comes before',
      code: 'const said = <p>\n  in <a href="/">part&#32;\n  </a> carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should report a closing break after a held space when words sit between them',
      code: 'const said = <p>\n  in <i>part{\' \'}\n  more\n  </i> carry\n</p>;',
      output: 'const said = <p>\n  in <i>part more\n  </i> carry\n</p>;',
      errors: [{messageId: 'beside'}, {messageId: 'beside'}]
    },
    {
      name: 'should report a closing break with no fix, even when the joined line would pass the line limit',
      code: `const said = <p>\n  ${long} words <i>part\n  </i> carry\n</p>;`,
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break that a no-break space comes before',
      code: 'const said = <p>\n  in <a href="/">part {n}\u00a0\n  </a> carry\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should report a held space at the end of a line inside an element once, with its own fix',
      code: 'const said = <p>\n  in <a href="/">part{\' \'}\n  </a> carry\n</p>;',
      output: 'const said = <p>\n  in <a href="/">part </a> carry\n</p>;',
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should report a held space at the end of a line in a file written with CRLF',
      code: 'const said = <p>\r\n  in <a href="/">part{\' \'}\r\n  </a> carry\r\n</p>;',
      output: 'const said = <p>\r\n  in <a href="/">part </a> carry\r\n</p>;',
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should not count a held space at the end of a CRLF line as a string that lifts the line limit',
      code: `const said = <p>\r\n  ${'w'.repeat(100)} <i>part{' '}\r\n  </i> carry ${'w'.repeat(20)}\r\n</p>;`,
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should refuse a closing break when the sentence carries on with a no-break space',
      code: 'const said = <p>\n  in <a href="/">part\n  </a>&nbsp;carry a volume\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should count a lone no-break space after the element as something that renders',
      code: 'const said = <p>\n  in <a href="/">part\n  </a>&nbsp;\n</p>;',
      output: null,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should move a word across a CRLF break with a CRLF',
      code: `const said = <p>\r\n  ${'v'.repeat(100)} the{' '}\r\n  <i>part</i> and more\r\n</p>;`,
      output: `const said = <p>\r\n  ${'v'.repeat(100)}\r\n  the <i>part</i> and more\r\n</p>;`,
      errors: [{messageId: 'beside'}]
    },
    {
      name: 'should fix only the held space when a closing break follows on the next line',
      code: `const said = <p>\n  ${'w'.repeat(50)} words{' '}\n  <i>part\n  </i> carry ${'w'.repeat(50)}\n</p>;`,
      output: `const said = <p>\n  ${'w'.repeat(50)} words <i>part\n  </i> carry ${'w'.repeat(50)}\n</p>;`,
      errors: [{messageId: 'beside'}, {messageId: 'beside'}]
    }
  ]
});

tester.run('within-the-limit', prose.rules['within-the-limit'], {
  valid: [
    {name: 'should accept a line of prose at the limit', code: `const said = <p>\n${'x'.repeat(59)} ${'x'.repeat(60)}\n</p>;`},
    {name: 'should accept a long line whose only breaks are inside a string', code: `const said = <Tip says="${long} ${half}">see</Tip>;`},
    {name: 'should accept a long line whose spaces between two words all come after the limit', code: `const said = <p>\n  <a href="${page}${page}">one</a>. Two three\n</p>;`},
    {name: 'should accept a long line that would still be too long after a break', code: `const said = <p>\n  <b>see also</b> <a href="${page}${page}">one</a>\n</p>;`}
  ],
  invalid: [
    {
      name: 'should refuse a long line of prose that holds a string, and join its end to the prose below',
      code: `const said = <p>\n  ${long} <code className="monospaced">one</code> two three\n  four\n</p>;`,
      output: `const said = <p>\n  ${'words '.repeat(16).trim()}\n  words <code className="monospaced">one</code> two three four\n</p>;`,
      errors: [{messageId: 'long', data: {length: '153', limit: '120'}}]
    },
    {
      name: 'should join the end of a long line to the prose below it',
      code: `const said = <p>\n  <a href="${page}">one</a> ${half}\n  four\n</p>;`,
      output: `const said = <p>\n  <a href="${page}">one</a> ${'words '.repeat(6).trim()}\n  ${'words '.repeat(4)}four\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should indent the new line under an element that opens the long one',
      code: `const said = <div>\n  <p className="paragraph">${long} ${half}</p>\n</div>;`,
      output: `const said = <div>\n  <p className="paragraph">${'words '.repeat(15).trim()}\n    ${'words '.repeat(12).trim()}</p>\n</div>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should indent the new line under an element that opens after code on the long one',
      code: `const said = () => {\n  return <p className="paragraph">${long} one</p>;\n};`,
      output: `const said = () => {\n  return <p className="paragraph">${'words '.repeat(14).trim()}\n    ${'words '.repeat(3)}one</p>;\n};`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should indent the new line under an element that opens after prose on the long one',
      code: `const said = <p>\n  one <b className="bold">${long} two</b> three\n</p>;`,
      output: `const said = <p>\n  one <b className="bold">${'words '.repeat(15).trim()}\n    ${'words '.repeat(2)}two</b> three\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should leave one space where it joins the prose below a long line that ends in a space',
      code: `const said = <p>\n  ${long} one two three four \n  five\n</p>;`,
      output: `const said = <p>\n  ${long} one two three\n  four five\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should refuse a long line once, and break it at the last space that fits, whichever element holds it',
      code: `const said = <p>\n  <b className="bold">one two</b> ${long} three four\n</p>;`,
      output: `const said = <p>\n  <b className="bold">one two</b> ${'words '.repeat(14).trim()}\n  ${'words '.repeat(3)}three four\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should join the end of a long line to the prose below it when the break is in another element',
      code: `const said = <p>\n  <b>${long} one two</b> <a href="/">three</a>, four\n  five\n</p>;`,
      output: `const said = <p>\n  <b>${long} one\n  two</b> <a href="/">three</a>, four five\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should keep a run of spaces whole, which a code sample lines up with',
      code: `const sample = <pre>\n  ${'words '.repeat(18)}ones  ${half}\n</pre>;`,
      output: `const sample = <pre>\n  ${'words '.repeat(18).trim()}\n  ones  ${half}\n</pre>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should leave the line below alone when the long one ends in an element, where JSX shows no space',
      code: `const said = <p>\n  ${long} one <a className="signpost" href="/">two</a>\n  , and three\n</p>;`,
      output: `const said = <p>\n  ${long}\n  one <a className="signpost" href="/">two</a>\n  , and three\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should leave the line below alone when the long one ends in an expression',
      code: `const said = <p>\n  ${long} one <b className="bold">two</b> {count}\n  s are\n</p>;`,
      output: `const said = <p>\n  ${long}\n  one <b className="bold">two</b> {count}\n  s are\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should leave the line below alone when only a space follows the last element',
      code: `const said = <p>\n  ${long} one <a className="signpost" href="/">two</a> \n  three\n</p>;`,
      output: `const said = <p>\n  ${long}\n  one <a className="signpost" href="/">two</a> \n  three\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should break prose too long for two lines, though what it moves is still too long',
      code: `const said = <p>\n  ${long} ${long} ${long}\n</p>;`,
      output: `const said = <p>\n  ${'words '.repeat(19).trim()}\n  ${'words '.repeat(32).trim()}\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should keep a no-break space that ends the long line, which the reader sees',
      code: `const said = <p>\n  ${long} one two three 10\u00a0\n  km\n</p>;`,
      output: `const said = <p>\n  ${long} one two three\n  10\u00a0 km\n</p>;`,
      errors: [{messageId: 'long'}]
    },
    {
      name: 'should break a long line in a file written with CRLF',
      code: `const said = <p>\r\n  ${long} ${half}\r\n  four\r\n</p>;`,
      output: `const said = <p>\r\n  ${'words '.repeat(19).trim()}\r\n  ${'words '.repeat(8)}four\r\n</p>;`,
      errors: [{messageId: 'long'}]
    }
  ]
});

const british = (word, american) => [{messageId: 'british', data: {british: word, american}}];

tester.run('american-spelling', prose.rules['american-spelling'], {
  valid: [
    {name: 'should accept a name spelled the American way', code: 'const colorOfCenter = 1;'},
    {name: 'should accept ARIA’s labelledby', code: '<div aria-labelledby="x" />;'},
    {name: 'should accept ARIA’s labelledby spelled as a property', code: 'const props = {ariaLabelledBy: 1};'},
    {name: 'should accept the American plural analyses', code: 'const analyses = 1;'},
    {name: 'should leave a string to the reader', code: "const said = 'the colour';"}
  ],
  invalid: [
    {name: 'should refuse a British name', code: 'const colour = 1;', errors: british('colour', 'color')},
    {name: 'should refuse a British word inside a camel-cased name', code: 'const wayLabelled = 1;', errors: british('labelled', 'labeled')},
    {name: 'should refuse labelled by when it is not ARIA’s', code: 'const labelledByHand = 1;', errors: british('labelled', 'labeled')},
    {name: 'should refuse a British word in capitals', code: 'const COLOUR = 1;', errors: british('colour', 'color')},
    {name: 'should refuse a British JSX name', code: '<Colour />;', errors: british('colour', 'color')},
    {name: 'should report a word said twice in one name once', code: 'const colourOnColour = 1;', errors: british('colour', 'color')},
    {name: 'should refuse an -ise verb’s form', code: 'const initialised = 1;', errors: british('initialised', 'initialized')},
    {name: 'should refuse an -our word with an ending', code: 'const colourful = 1;', errors: british('colourful', 'colorful')},
    {name: 'should refuse an -re word’s form', code: 'const centred = 1;', errors: british('centred', 'centered')},
    {name: 'should refuse a doubled l', code: 'const fuelling = 1;', errors: british('fuelling', 'fueling')},
    {name: 'should refuse an irregular spelling', code: 'const analysed = 1;', errors: british('analysed', 'analyzed')},
    {name: 'should refuse a plain plural', code: 'const cheques = 1;', errors: british('cheques', 'checks')}
  ]
});
