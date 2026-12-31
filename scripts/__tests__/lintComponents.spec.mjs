import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {components} from '../lint/components/index.mjs';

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
      name: 'should see through useCallback taken from React',
      code: 'const row = React.useCallback(r => <tr/>, []);\nrows.map(row);',
      errors: [{messageId: 'called', data: {name: 'row'}}]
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
    {name: 'should accept a value given to the context that will hold it', code: 'const Frame = ({pageUnknown, children}) => <UnknownPageContext.Provider value={pageUnknown}>{children}</UnknownPageContext.Provider>;'},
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

tester.run('state-in-a-reducer', components.rules['state-in-a-reducer'], {
  valid: [
    {name: 'should accept a value made once', code: `${fromReact}\nconst [hand] = useState(() => tableStore());`},
    {name: 'should accept a useState that is not React\'s', code: 'const [count, setCount] = useState(0);'},
    {name: 'should accept useState handed to another call', code: `${fromReact}\nconst hands = wrapped(useState);`}
  ],
  invalid: [
    {
      name: 'should refuse state with its setter',
      code: `${fromReact}\nconst [name, setName] = useState(unnamed);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse a setter with the state left out',
      code: `${fromReact}\nconst [, setName] = useState(unnamed);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse the state and its setter kept as one',
      code: `${fromReact}\nconst named = useState(unnamed);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse the state and its setter gathered by a rest',
      code: `${fromReact}\nconst [...named] = useState(unnamed);`,
      errors: [{messageId: 'changed'}]
    },
    {
      name: 'should refuse useState imported under another name',
      code: "import {useState as useKept} from 'react';\nconst [name, setName] = useKept(unnamed);",
      errors: [{messageId: 'changed'}]
    }
  ]
});

tester.run('no-dressed-element', components.rules['no-dressed-element'], {
  valid: [
    {name: 'should accept a component that holds behavior', code: 'const Menu = props => {\n  const closing = useClosing();\n  return <menu {...props} ref={closing.ref}/>;\n};'},
    {name: 'should accept an element that answers an event', code: 'const Dismiss = ({children}) => <button onClick={event => event.stopPropagation()}>{children}</button>;'},
    {
      name: 'should accept an element with a handler and a ref of its own',
      code: 'const closes = event => event.currentTarget.close();\nconst held = dialog => () => dialog.close();\n'
        + 'const Modal = ({children}) => <dialog ref={held} onClick={closes}>{children}</dialog>;'
    },
    {name: 'should accept content worked out by a call', code: 'const Price = ({amount}) => <output className="paragraph">{money.said(amount)}</output>;'},
    {name: 'should accept content looked up from data', code: 'const Mark = ({kind}) => <span className="caption">{marks[kind]}</span>;'},
    {name: 'should accept an attribute chosen from a prop', code: 'const Row = ({last, children}) => <li className={last ? \'last\' : \'row\'}>{children}</li>;'},
    {name: 'should accept a class answered by a hook', code: 'const Row = ({kind, children}) => <li className={useLook(kind)}>{children}</li>;'},
    {name: 'should accept a class answered by what a hook holds', code: 'const Row = ({kind, children}) => <li className={useLooks().worn(kind)}>{children}</li>;'},
    {name: 'should accept a class answered by a call given nothing', code: 'const Row = ({slide, children}) => <li className={slide.className()}>{children}</li>;'},
    {
      name: 'should accept a class worked out before it is worn',
      code: 'const Row = ({at, children}) => {\n  const look = looks.worn(at % 2);\n  return <li className={look}>{children}</li>;\n};'
    },
    {name: 'should accept a class answered by a call given something worked out', code: 'const Row = ({at, children}) => <li className={looks.worn(at % 2)}>{children}</li>;'},
    {
      name: 'should accept an element whose class a prop picks, beside its text',
      code: 'const Part = ({kind, name}) => <><rect className={looks.worn(kind)}/><text className="caption">{name}</text></>;'
    },
    {name: 'should accept several elements that act together', code: 'const Field = ({label, children}) => <label><span>{label}</span>{children}</label>;'},
    {name: 'should accept words of its own beside what it is given', code: 'const Part = ({at}) => <p className="caption">Part {at}</p>;'},
    {name: 'should accept words of its own beside what it is given, in a template', code: 'const Part = ({at}) => <p className="caption">{`Part ${at}`}</p>;'},
    {name: 'should accept content picked out of what it is given', code: 'const Name = ({user}) => <h3 className="bold">{user.name}</h3>;'},
    {name: 'should accept a body that works something out first', code: 'const Price = ({amount}) => {\n  const said = money.said(amount);\n  return <output className="paragraph">{said}</output>;\n};'},
    {name: 'should accept an attribute worked out inside a style', code: 'const Bar = ({at}) => <span className="bar" style={{width: percent(at)}}/>;'},
    {name: 'should accept a part of a page, which takes no props', code: 'const RuleLocationDrawing = () => <section><h3>Where a rule lives</h3><p className="paragraph">In one place.</p></section>;'},
    {name: 'should accept a function that is no component', code: 'const rows = names.map(({name}) => <li className="row">{name}</li>);'}
  ],
  invalid: [
    {
      name: 'should refuse an element with fixed classes around its children',
      code: 'const Piece = ({children}) => <li className="piece">{children}</li>;',
      errors: [{messageId: 'dressed', data: {name: 'Piece', tag: 'li'}}]
    },
    {
      name: 'should refuse an element whose class a prop picks from a record',
      code: 'const Box = ({kind, ...box}) => <rect className={partLook[kind]} {...box}/>;',
      errors: [{messageId: 'dressed', data: {name: 'Box', tag: 'rect'}}]
    },
    {
      name: 'should refuse an element whose class a call answers from a prop',
      code: 'const Circle = ({kind, ...circle}) => <circle className={looks.worn(kind)} {...circle}/>;',
      errors: [{messageId: 'dressed', data: {name: 'Circle', tag: 'circle'}}]
    },
    {
      name: 'should refuse an element the props are spread onto',
      code: 'const Entry = ({className, ...li}) => <li {...li} className={classes.of(\'entry\', className)}/>;',
      errors: [{messageId: 'dressed', data: {name: 'Entry', tag: 'li'}}]
    },
    {
      name: 'should refuse an element that reads its props as members',
      code: 'const Verdict = props => <output aria-label={props[\'aria-label\']} className="bold">{props.children}</output>;',
      errors: [{messageId: 'dressed', data: {name: 'Verdict', tag: 'output'}}]
    },
    {
      name: 'should refuse one declared as a function that reads its props as members',
      code: 'function Verdict(props) {\n  return <output className="bold">{props.children}</output>;\n}',
      errors: [{messageId: 'dressed', data: {name: 'Verdict', tag: 'output'}}]
    },
    {
      name: 'should refuse one written as a named function that reads its props as members',
      code: 'const Verdict = function Said(props) {\n  return <output className="bold">{props.children}</output>;\n};',
      errors: [{messageId: 'dressed'}]
    },
    {
      name: 'should refuse an element nested alone in another',
      code: 'const PieceCode = ({children}) => <pre className="listing"><code>{children}</code></pre>;',
      errors: [{messageId: 'dressed', data: {name: 'PieceCode', tag: 'pre'}}]
    },
    {
      name: 'should refuse an attribute that only writes the props out',
      code: 'const Chevron = ({x, y}) => <polyline className="chevron" transform={`translate(${x} ${y})`}/>;',
      errors: [{messageId: 'dressed', data: {name: 'Chevron', tag: 'polyline'}}]
    },
    {
      name: 'should refuse an attribute that adds words to a prop with a plus',
      code: "const Remover = ({name, onClick}) => <button aria-label={'Remove ' + name} onClick={onClick}>×</button>;",
      errors: [{messageId: 'dressed', data: {name: 'Remover', tag: 'button'}}]
    },
    {
      name: 'should refuse one that takes no props',
      code: 'const TheList = () => <ul className="list card"><li>List</li></ul>;',
      errors: [{messageId: 'dressed', data: {name: 'TheList', tag: 'ul'}}]
    },
    {
      name: 'should refuse an element returned from a body that does nothing else',
      code: 'function Says({children}) {\n  return <p className="step-says">{children}</p>;\n}',
      errors: [{messageId: 'dressed', data: {name: 'Says', tag: 'p'}}]
    },
    {
      name: 'should refuse an element whose only handler is the one it is given',
      code: 'const Choice = ({onClick, children}) => <button className="item" onClick={onClick}>{children}</button>;',
      errors: [{messageId: 'dressed', data: {name: 'Choice', tag: 'button'}}]
    },
    {
      name: 'should refuse a dressed element that is memoized',
      code: 'const Says = memo(({children}) => <p className="step-says">{children}</p>);',
      errors: [{messageId: 'dressed', data: {name: 'Says', tag: 'p'}}]
    },
    {
      name: 'should refuse a negative number as a fixed attribute',
      code: 'const Quiet = ({children}) => <button tabIndex={-1}>{children}</button>;',
      errors: [{messageId: 'dressed', data: {name: 'Quiet', tag: 'button'}}]
    },
    {
      name: 'should refuse a fixed style',
      code: 'const Bar = ({children}) => <p style={{margin: 0}}>{children}</p>;',
      errors: [{messageId: 'dressed', data: {name: 'Bar', tag: 'p'}}]
    },
    {
      name: 'should refuse one with a comment beside its children',
      code: 'const Says = ({children}) => <p>{/* said */}{children}</p>;',
      errors: [{messageId: 'dressed', data: {name: 'Says', tag: 'p'}}]
    },
    {
      name: 'should refuse one with a space beside its children',
      code: "const Says = ({children}) => <p>{children}{' '}</p>;",
      errors: [{messageId: 'dressed', data: {name: 'Says', tag: 'p'}}]
    },
    {
      name: 'should refuse one that only names a fixed value first',
      code: "const Says = ({children}) => {\n  const look = 'step-says';\n  return <p className={look}>{children}</p>;\n};",
      errors: [{messageId: 'dressed', data: {name: 'Says', tag: 'p'}}]
    },
    {
      name: 'should refuse one whose words are fixed and whose handler is the one it is given',
      code: 'const Dismissal = ({onRemoved}) => <button className="remove" onClick={onRemoved}>×</button>;',
      errors: [{messageId: 'dressed', data: {name: 'Dismissal', tag: 'button'}}]
    }
  ]
});

tester.run('context-through-a-hook', components.rules['context-through-a-hook'], {
  valid: [
    {name: 'should accept a component that reads a context through its hook', code: 'import {useMarketRead} from \'@components/market\';\nconst Price = () => <p>{useMarketRead(newest)}</p>;'},
    {name: 'should accept React\'s other hooks', code: 'import {useId, useState} from \'react\';'},
    {name: 'should accept another module\'s useContext', code: 'import {useContext} from \'@components/market\';'}
  ],
  invalid: [
    {name: 'should refuse useContext', code: 'import {FC, useContext} from \'react\';', errors: [{messageId: 'read'}]},
    {name: 'should refuse useContext under another name', code: 'import {useContext as read} from \'react\';', errors: 1},
    {name: 'should refuse useContext reached through React', code: 'import * as React from \'react\';\nconst Price = () => <p>{React.useContext(MarketContext)}</p>;', errors: 1},
    {name: 'should refuse use, which reads a context too', code: 'import {FC, use} from \'react\';', errors: [{messageId: 'read'}]},
    {name: 'should refuse use reached through React', code: 'import * as React from \'react\';\nconst Price = () => <p>{React.use(MarketContext)}</p>;', errors: 1}
  ]
});

tester.run('named-where-written', components.rules['named-where-written'], {
  valid: [
    {name: 'should accept a component written in the file', code: 'const Row = ({name}) => <li>{name}</li>;\nconst list = <Row name="a"/>;'},
    {name: 'should accept an imported component', code: 'import {Row} from "./Row";\nconst list = <Row name="a"/>;'},
    {
      name: 'should accept a named export that lazy loads',
      code: 'const Room = lazy(() => import("./Room").then(({Room}) => ({default: Room})));\nconst page = <Room/>;'
    },
    {name: 'should accept a component made by lazy or memo', code: 'const Room = lazy(() => import("./Room"));\nconst Row = memo(({name}) => <li>{name}</li>);\nconst page = <Room><Row name="a"/></Room>;'},
    {name: 'should accept a component wrapped by React.memo where it is written', code: 'const Row = React.memo(({name}) => <li>{name}</li>);\nconst list = <Row name="a"/>;'},
    {name: 'should accept a component wrapped by forwardRef where it is written', code: 'const Row = forwardRef((props, ref) => <li ref={ref}/>);\nconst list = <Row/>;'},
    {name: 'should accept a component declared as a function', code: 'function Row() { return <li>a</li>; }\nconst list = <Row/>;'},
    {name: 'should accept a context made in the file', code: 'const RankContext = createContext(3);\nconst page = <RankContext value={4}/>;'},
    {name: 'should accept a provider of a context made in the file', code: 'const RankContext = createContext(3);\nconst page = <RankContext.Provider value={4}/>;'},
    {name: 'should accept a provider of an imported context', code: 'import {RankContext} from "./rankContext";\nconst page = <RankContext.Provider value={4}/>;'},
    {name: 'should accept memo around a component named elsewhere', code: 'import {PlainRow} from "./PlainRow";\nconst Row = memo(PlainRow);\nconst list = <Row/>;'},
    {name: 'should accept memo around a component wrapped by forwardRef', code: 'const Row = memo(forwardRef((props, ref) => <li ref={ref}/>));\nconst list = <Row/>;'},
    {name: 'should accept a member of React imported by its default', code: 'import React from "react";\nconst page = <React.Suspense/>;'},
    {name: 'should accept a tag whose name a value in the file has too', code: 'const Heading = ({title}) => <title>{title}</title>;'},
    {name: 'should accept a member of a module imported whole', code: 'import * as React from "react";\nconst page = <React.Suspense/>;'},
    {name: 'should accept a tag', code: 'const page = <section><h3>title</h3></section>;'},
    {
      name: 'should accept each choice written by its own name',
      code: 'import {Eager} from "./Eager";\nimport {Lazy} from "./Lazy";\nconst Table = ({pace}) => pace === "eager" ? <Eager/> : <Lazy/>;'
    }
  ],
  invalid: [
    {
      name: 'should refuse a member of an imported record',
      code: 'import {builds} from "./builds";\nconst page = <builds.Accordion/>;',
      errors: [{messageId: 'picked', data: {name: 'builds.Accordion'}}]
    },
    {
      name: 'should refuse a provider of a context picked from a record',
      code: 'import {contexts} from "./contexts";\nconst page = <contexts.Rank.Provider value={4}/>;',
      errors: [{messageId: 'picked', data: {name: 'contexts.Rank.Provider'}}]
    },
    {
      name: 'should refuse a member of a record imported by its default',
      code: 'import builds from "./builds";\nconst page = <builds.Accordion/>;',
      errors: [{messageId: 'picked', data: {name: 'builds.Accordion'}}]
    },
    {
      name: 'should refuse two components that only wrap each other',
      code: 'const First = memo(Second);\nconst Second = memo(First);\nconst page = <First/>;',
      errors: [{messageId: 'picked', data: {name: 'First'}}]
    },
    {
      name: 'should refuse memo around a component taken as a prop',
      code: 'const Page = ({Table}) => {\n  const Still = memo(Table);\n  return <Still/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Still'}}]
    },
    {
      name: 'should refuse a component given its value later',
      code: 'let Row;\nconst list = <Row/>;',
      errors: [{messageId: 'picked', data: {name: 'Row'}}]
    },
    {
      name: 'should refuse a component picked from a record',
      code: 'const Page = ({build}) => {\n  const Table = tables[build];\n  return <Table/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Table'}}]
    },
    {
      name: 'should refuse a component taken out of a record by its member',
      code: 'const Page = ({fold}) => {\n  const {Accordion: Known, sample} = builds[fold];\n  return <Known sample={sample}/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Known'}}]
    },
    {
      name: 'should refuse a component picked by a choice',
      code: 'const Page = ({pace}) => {\n  const Table = pace === "eager" ? Eager : Lazy;\n  return <Table/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Table'}}]
    },
    {
      name: 'should refuse a tag picked into a name',
      code: 'const Title = ({deep, children}) => {\n  const Rank = deep ? "h4" : "h3";\n  return <Rank>{children}</Rank>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Rank'}}]
    },
    {
      name: 'should refuse a component that arrived as a parameter',
      code: 'const Page = ({Table}) => <Table/>;\nconst seat = Build => render(<Build/>);',
      errors: [{messageId: 'picked', data: {name: 'Table'}}, {messageId: 'picked', data: {name: 'Build'}}]
    },
    {
      name: 'should refuse a component returned by a call',
      code: 'const Page = () => {\n  const Title = titleFor(rank);\n  return <Title/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Title'}}]
    },
    {
      name: 'should refuse a component taken out of what a call returns',
      code: 'const Page = () => {\n  const {step: Title} = useRanks();\n  return <Title/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'Title'}}]
    },
    {
      name: 'should refuse a member of a value picked from a record',
      code: 'const Page = ({fold}) => {\n  const build = builds[fold];\n  return <build.Accordion/>;\n};',
      errors: [{messageId: 'picked', data: {name: 'build.Accordion'}}]
    },
    {
      name: 'should refuse a component read off the props',
      code: 'const Page = props => <props.Table/>;',
      errors: [{messageId: 'picked', data: {name: 'props.Table'}}]
    },
    {
      name: 'should refuse a picked component that memo wraps',
      code: 'const Table = memo(tables[build]);\nconst page = <Table/>;',
      errors: [{messageId: 'picked', data: {name: 'Table'}}]
    },
    {
      name: 'should refuse a loader picked inside the function lazy takes',
      code: 'const Table = lazy(() => loaders[build]());\nconst page = <Table/>;',
      errors: [{messageId: 'picked', data: {name: 'Table'}}]
    },
    {
      name: 'should refuse a path put together inside the function lazy takes',
      code: 'const Table = lazy(() => import(`./${build}`));\nconst page = <Table/>;',
      errors: [{messageId: 'picked', data: {name: 'Table'}}]
    },
    {
      name: 'should refuse a picked loader that lazy wraps',
      code: 'const Table = lazy(loaders[build]);\nconst page = <Table/>;',
      errors: [{messageId: 'picked', data: {name: 'Table'}}]
    },
    {
      name: 'should refuse a component drawn from a list of components',
      code: 'for (const Row of rows) drawn.push(<Row/>);',
      errors: [{messageId: 'picked', data: {name: 'Row'}}]
    }
  ]
});
