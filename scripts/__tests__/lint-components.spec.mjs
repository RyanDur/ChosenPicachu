import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {components} from '../lint/components.mjs';

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}}
}});

tester.run('rendered-as-jsx', components.rules['rendered-as-jsx'], {
  valid: [
    {name: 'should accept a component rendered as JSX', code: 'const TabHeader = ({topic}) => <h1>{topic}</h1>;\nconst page = <TabHeader topic="tables"/>;'},
    {name: 'should accept an inline arrow that returns JSX', code: 'const rows = names.map(name => <li>{name}</li>);'},
    {name: 'should accept a call of a function that returns no JSX', code: 'const label = topic => `Demos ${topic}`;\nconst title = label(topic);'},
    {name: 'should accept a function handed by name to something other than map', code: 'const header = topic => <h1>{topic}</h1>;\nconst shown = concern.either(header, () => null);'},
    {
      name: 'should accept a call of a local that shadows a function returning JSX',
      code: 'const label = x => <span>{x}</span>;\nconst Count = ({n}) => {\n  const label = m => `${m} items`;\n  return <p>{label(n)}</p>;\n};'
    },
    {
      name: 'should not count JSX returned from an inner callback as the outer function\'s',
      code: 'const names = list => list.map(name => { return <li>{name}</li>; });\nconst shown = names(list);'
    },
    {name: 'should accept a call of a prop', code: 'const Picks = ({onPicked}) => <button onClick={() => onPicked(1)}/>;'}
  ],
  invalid: [
    {
      name: 'should refuse a call of a function whose body is JSX',
      code: 'const tabHeader = topic => <h1>{topic}</h1>;\nconst page = tabHeader(topic);',
      errors: [{messageId: 'called', data: {name: 'tabHeader'}}]
    },
    {
      name: 'should refuse a call of a function that returns JSX from a branch',
      code: 'const said = draft => {\n  if (draft.sent) return <a href="/">Read it</a>;\n  return \'\';\n};\nconst words = said(draft);',
      errors: [{messageId: 'called', data: {name: 'said'}}]
    },
    {
      name: 'should refuse a function that returns JSX handed to map by name',
      code: 'function headerOf(concern) { return <h1>{concern}</h1>; }\nconst header = useConcern().map(headerOf);',
      errors: [{messageId: 'called', data: {name: 'headerOf'}}]
    },
    {
      name: 'should refuse a function whose JSX is one side of a choice',
      code: 'const shown = x => x ? <a/> : null;\nconst both = x => x && <b/>;\nshown(1);\nboth(1);',
      errors: [{messageId: 'called', data: {name: 'shown'}}, {messageId: 'called', data: {name: 'both'}}]
    },
    {
      name: 'should refuse a function expression assigned to a name',
      code: 'const row = function (r) { return <tr/>; };\nrow(1);',
      errors: [{messageId: 'called', data: {name: 'row'}}]
    },
    {
      name: 'should see through useCallback, a type assertion and a returned name',
      filename: 'src/typed.tsx',
      code: 'const row = useCallback(r => <tr/>, []);\nconst cell = ((c) => <td/>) as FC;\nconst note = () => { const said = <p/>; return said as ReactElement; };\nrows.map(row);\ncell(1);\nnote();',
      errors: [{messageId: 'called', data: {name: 'row'}}, {messageId: 'called', data: {name: 'cell'}}, {messageId: 'called', data: {name: 'note'}}]
    },
    {
      name: 'should tell a component called as a function to render it',
      code: 'const TabHeader = ({topic}) => <h1>{topic}</h1>;\nconst page = TabHeader({topic});',
      errors: [{message: 'render TabHeader as JSX, <Name …/>, and name it in PascalCase if it isn\'t'}]
    }
  ]
});

tester.run('no-forwarded-props', components.rules['no-forwarded-props'], {
  valid: [
    {name: 'should accept a prop the component reads itself', code: 'const Count = ({parts}) => <p>{parts.length}</p>;'},
    {name: 'should accept a callback handed to map, though its result is named in PascalCase', code: 'const Items = list.map(({item}) => <Item item={item}/>);'},
    {name: 'should accept a callback handed to useCallback', code: 'const Render = useCallback(({row}) => <Row row={row}/>, []);'},
    {name: 'should accept a prop read here and also given to a component', code: 'const Part = ({part}) => <section><h2>{part.name}</h2><PartFoot part={part}/></section>;'},
    {name: 'should accept a class name handed to the component inside', code: 'const Plate = ({className}) => <Card className={className}/>;'},
    {name: 'should accept an id handed on under another prop name', code: 'const StoryCard = ({titleId}) => <Can id={titleId}/>;'},
    {name: 'should accept a label handed on as an aria attribute', code: 'const Framed = ({linkName}) => <Link aria-label={linkName}/>;'},
    {name: 'should accept a handler handed to the component that fires it', code: 'const UserMenu = ({onRemoved}) => <Item onClick={onRemoved}/>;'},
    {name: 'should accept a prop given to an element', code: 'const Field = ({shown}) => <output value={shown}/>;'},
    {name: 'should leave a lower-case function that returns JSX to rendered-as-jsx', code: 'const rowOf = ({groups}) => <Row groups={groups}/>;'},
    {name: 'should accept a value given to the context that will hold it', code: 'const Frame = ({pageUnknown, children}) => <PageUnknown.Provider value={pageUnknown}>{children}</PageUnknown.Provider>;'},
    {name: 'should accept a value given to a provider component', code: 'const SiteProviders = ({environment, children}) => <EnvironmentProvider environment={environment}>{children}</EnvironmentProvider>;'},
    {name: 'should accept a value handed to the control inside', code: 'const Dial = ({value}) => <Pill value={value}/>;'},
    {name: 'should accept open handed to the fold inside', code: 'const Story = ({open}) => <Fold open={open}/>;'},
    {name: 'should accept the rest of the attributes spread onto an element', code: 'const Field = ({label, ...rest}) => <label>{label}<input {...rest}/></label>;'},
    {name: 'should accept the rest of a control\'s attributes spread onto the control inside', code: 'const ItemLink = ({className, ...link}) => <Link {...link} className={className}/>;'},
    {name: 'should accept the rest spread onto the control a block body returns', code: 'function ItemLink({className, ...link}) { return <Link {...link} className={className}/>; }'},
    {name: 'should accept the rest spread onto the control either branch returns', code: 'const DateInput = ({readOnly, ...rest}) => readOnly ? <Input type="text" readOnly {...rest}/> : <Input type="date" {...rest}/>;'},
    {name: 'should accept an element spreading its own attributes', code: 'const Pill = props => <input {...props}/>;'},
    {name: 'should accept all the props spread onto the control it returns, as the rest is', code: 'const DateInput = props => <Input type="date" {...props}/>;'},
    {name: 'should accept a drawing attribute handed to the line inside', code: 'const Arrow = ({markerEnd}) => <Line markerEnd={markerEnd}/>;'},
    {name: 'should accept a gradient stop\'s offset handed to the stop inside', code: 'const Band = ({offset}) => <svg><Stop offset={offset}/></svg>;'}
  ],
  invalid: [
    {
      name: 'should refuse a prop received only to be given to another component',
      code: 'const PartsBeside = ({groups, children}) => <aside><PartsList groups={groups}/>{children}</aside>;',
      errors: [{messageId: 'forwarded', data: {name: 'groups'}}]
    },
    {
      name: 'should refuse a prop given to two components and read by neither giver',
      code: 'const DemoTabs = ({topic}) => <nav><DemoTab current={topic}/><TabPager topic={topic}/></nav>;',
      errors: [{messageId: 'forwarded', data: {name: 'topic'}}]
    },
    {
      name: 'should refuse a renamed prop received only to be given on',
      code: 'function Exhibit({folds: given}) { return <Platform folds={given}/>; }',
      errors: [{messageId: 'forwarded', data: {name: 'folds'}}]
    },
    {
      name: 'should refuse a prop given on through a context member\'s tag',
      code: 'const Shell = ({can}) => <Story.Card can={can}/>;',
      errors: [{messageId: 'forwarded', data: {name: 'can'}}]
    },
    {
      name: 'should refuse a component that spreads all its props onto a component inside',
      code: 'const Story = told => <article><StoryShell {...told}/></article>;',
      errors: [{messageId: 'spread', data: {name: 'told'}}]
    },
    {
      name: 'should refuse the rest spread onto a component a nested function returns',
      code: 'const Pills = ({label, items, ...rest}) => <ul>{items.map(item => { return <Pill key={item} {...rest}/>; })}{label}</ul>;',
      errors: [{messageId: 'rest', data: {name: 'rest'}}]
    },
    {
      name: 'should refuse the rest of the props spread onto a component inside',
      code: 'const DialRow = ({label, ...pills}) => <li>{label}<PillGlider {...pills}/></li>;',
      errors: [{messageId: 'rest', data: {name: 'pills'}}]
    },
    {
      name: 'should refuse all the props spread onto a component inside beside a member the component reads',
      code: 'const Story = told => <article id={told.titleId}><StoryShell {...told}/></article>;',
      errors: [{messageId: 'spread', data: {name: 'told'}}]
    },
    {
      name: 'should refuse a prop received only to be given on when the props have a default',
      code: 'const Shell = ({can} = {}) => <Story can={can}/>;',
      errors: [{messageId: 'forwarded', data: {name: 'can'}}]
    },
    {
      name: 'should refuse a member of the props received only to be given on',
      code: 'const Story = props => <StoryShell groups={props.groups}/>;',
      errors: [{messageId: 'forwarded', data: {name: 'groups'}}]
    },
    {
      name: 'should refuse a prop given on from a memoized component',
      code: 'const Shell = memo(({can}) => <Story can={can}/>);',
      errors: [{messageId: 'forwarded', data: {name: 'can'}}]
    },
    {
      name: 'should refuse a prop given on through a cast',
      code: 'const Shell = ({can}) => <Story can={can as string}/>;',
      filename: 'Shell.tsx',
      errors: [{messageId: 'forwarded', data: {name: 'can'}}]
    }
  ]
});

const fromReact = "import {useState} from 'react';";
const reactItself = "import React from 'react';";

tester.run('state-in-a-reducer', components.rules['state-in-a-reducer'], {
  valid: [
    {name: 'should accept a value made once', code: `${fromReact}\nconst [hand] = useState(() => tableStore());`},
    {name: 'should accept a reducer', code: 'const [name, dispatch] = useReducer(reduce, unnamed);'},
    {name: 'should accept React.useState made once', code: `${reactItself}\nconst [hand] = React.useState(() => tableStore());`},
    {name: 'should accept a useState that is not React\'s', code: 'const [n, setN] = useState(0);'},
    {name: 'should accept useState on something that is not React', code: `${reactItself}\nconst [n, setN] = store.useState(0);`}
  ],
  invalid: [
    {name: 'should refuse state with its setter', code: `${fromReact}\nconst [name, setName] = useState(unnamed);`, errors: [{messageId: 'changed'}]},
    {name: 'should refuse a setter reached by a hole', code: `${fromReact}\nconst [, setName] = useState(unnamed);`, errors: [{messageId: 'changed'}]},
    {name: 'should refuse state kept whole', code: `${fromReact}\nconst named = useState(unnamed);`, errors: [{messageId: 'changed'}]},
    {name: 'should refuse state read in place', code: `${fromReact}\nconst name = useState(unnamed)[0];`, errors: [{messageId: 'changed'}]},
    {name: 'should refuse a setter reached by a rest', code: `${fromReact}\nconst [...pair] = useState(0);`, errors: [{messageId: 'changed'}]},
    {
      name: 'should refuse useState under another name',
      code: "import {useState as useKept} from 'react';\nconst [n, setN] = useKept(0);",
      errors: [{messageId: 'changed'}]
    },
    {name: 'should refuse useState reached through React', code: `${reactItself}\nconst [n, setN] = React.useState(0);`, errors: [{messageId: 'changed'}]},
    {name: 'should refuse useState reached through React by its name in brackets', code: `${reactItself}\nconst [n, setN] = React['useState'](0);`, errors: [{messageId: 'changed'}]},
    {
      name: 'should refuse useState reached through React by its name in a template',
      code: "import React from 'react';\nconst [n, setN] = React[`useState`](0);",
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState taken out of React',
      code: `${reactItself}\nconst {useState} = React;\nconst [n, setN] = useState(0);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState reached through React imported as its default',
      code: "import {default as Kit} from 'react';\nconst [n, setN] = Kit.useState(0);",
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState reached through React imported whole',
      code: "import * as Kit from 'react';\nconst [n, setN] = Kit.useState(0);",
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState reached through another name for React',
      code: `${reactItself}\nconst kit = React;\nconst [n, setN] = kit.useState(0);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState taken out of React with a default',
      code: `${reactItself}\nconst {useState: use = fallback} = React;\nconst [n, setN] = use(0);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState given another name after its import',
      code: "import {useState} from 'react';\nconst keep = useState;\nconst [n, setN] = keep(0);",
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState read off React into another name',
      code: `${reactItself}\nconst keep = React.useState;\nconst [n, setN] = keep(0);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState taken out of React by a quoted key',
      code: `${reactItself}\nconst {'useState': use} = React;\nconst [n, setN] = use(0);`,
      errors: [{messageId: 'changed'}]
    }
  ]
});
