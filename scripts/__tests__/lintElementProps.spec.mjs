import {RuleTester} from 'eslint';
import parser from '@babel/eslint-parser';
import {components} from '../lint/components/index.mjs';

const tester = new RuleTester({languageOptions: {
  parser,
  parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}}
}});

const refused = (...props) => props.map(name => ({messageId: 'held', data: {name}}));

tester.run('no-element-props', components.rules['no-element-props'], {
  valid: [
    {name: 'should accept a prop that holds words', filename: 'src/Figure.tsx', code: 'const Figure: FC<{says: string}> = ({says}) => <p>{says}</p>;'},
    {
      name: 'should accept children, which are written between the tags', filename: 'src/Card.tsx',
      code: 'const Card: FC<PropsWithChildren<{label: string}>> = ({label, children}) => <section aria-label={label}>{children}</section>;'
    },
    {name: 'should accept a handler', filename: 'src/Pick.tsx', code: 'const Pick: FC<{onPicked: (name: string) => void}> = ({onPicked}) => <button onClick={() => onPicked("a")}/>;'},
    {
      name: 'should accept a handler that is told of an element', filename: 'src/Pick.tsx',
      code: 'const Pick: FC<{onPicked: (drawn: ReactNode) => void}> = ({onPicked}) => <button onClick={() => onPicked(null)}/>;'
    },
    {name: 'should accept a method that is told of an element', filename: 'src/Pick.tsx', code: 'const Pick: FC<{picked(drawn: ReactNode): void}> = () => null;'},
    {name: 'should accept a handler named by its type that is told of an element', filename: 'src/Pick.tsx', code: 'const Pick: FC<{onPicked: Dispatch<ReactNode>}> = () => null;'},
    {
      name: 'should accept a record of elements that no component takes', filename: 'src/Part.tsx',
      code: 'type Writing = {introduction: ReactNode};\nconst writings: Record<string, Writing> = {first: {introduction: <p/>}};\nconst Part: FC<{name: string}> = ({name}) => <div>{writings[name].introduction}</div>;'
    },
    {
      name: 'should accept a field read off an element\'s type', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<{cell: ReactElement["props"]}> = () => null;'
    },
    {
      name: 'should accept the fields picked from a record that also holds an element', filename: 'src/Panel.tsx',
      code: 'type Step = {verdict: string; story: ReactNode};\nconst Panel: FC<Pick<Step, "verdict">> = () => null;'
    },
    {
      name: 'should accept a record with its element left out', filename: 'src/Panel.tsx',
      code: 'type Step = {verdict: string; story: ReactNode};\nconst Panel: FC<Omit<Step, "story">> = () => null;'
    },
    {
      name: 'should accept the name of a field in a record that holds an element', filename: 'src/Panel.tsx',
      code: 'type Step = {verdict: string; story: ReactNode};\nconst Panel: FC<{field: keyof Step}> = () => null;'
    },
    {name: 'should accept a function named for the props it draws from', filename: 'src/draws.ts', code: 'type DrawsFromProps = (props: {name: string}) => ReactNode;'},
    {name: 'should accept a type that names itself', filename: 'src/Tree.tsx', code: 'type Branch = {label: string; branches: Branch[]};\nconst Tree: FC<Branch> = ({label}) => <p>{label}</p>;'}
  ],
  invalid: [
    {name: 'should refuse a prop that holds an element', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: ReactNode}> = ({title}) => <div>{title}</div>;', errors: refused('title')},
    {name: 'should refuse a prop typed ReactElement', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: ReactElement}> = () => null;', errors: refused('title')},
    {name: 'should refuse a prop typed JSX.Element', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: JSX.Element}> = () => null;', errors: refused('title')},
    {name: 'should refuse an element\'s type reached through React', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: React.ReactNode}> = () => null;', errors: refused('title')},
    {name: 'should refuse JSX.Element reached through React', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: React.JSX.Element}> = () => null;', errors: refused('title')},
    {name: 'should refuse a prop that holds words or an element', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: string | ReactNode}> = () => null;', errors: refused('title')},
    {name: 'should refuse a list of elements', filename: 'src/Panel.tsx', code: 'const Panel: FC<{rows: readonly ReactNode[]}> = () => null;', errors: refused('rows')},
    {name: 'should refuse a record of elements', filename: 'src/Panel.tsx', code: 'const Panel: FC<{parts: Record<string, ReactNode>}> = () => null;', errors: refused('parts')},
    {name: 'should refuse a function that answers with an element', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: () => ReactNode}> = () => null;', errors: refused('title')},
    {name: 'should refuse a method that answers with an element', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title(): ReactNode}> = () => null;', errors: refused('title')},
    {
      name: 'should refuse a prop in a type the component names', filename: 'src/Panel.tsx',
      code: 'type Shape = {title: ReactNode};\nconst Panel: FC<Shape> = () => null;', errors: refused('title')
    },
    {
      name: 'should refuse a prop in a type written further down', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<Shape> = () => null;\ntype Shape = {title: ReactNode};', errors: refused('title')
    },
    {
      name: 'should refuse a prop beside children', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<PropsWithChildren<{title: ReactNode}>> = () => null;', errors: refused('title')
    },
    {
      name: 'should refuse a prop in one part of a joined type', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<{name: string} & {title: ReactNode}> = () => null;', errors: refused('title')
    },
    {
      name: 'should refuse a prop typed by another name for an element', filename: 'src/Panel.tsx',
      code: 'type Drawn = ReactNode;\nconst Panel: FC<{title: Drawn}> = () => null;', errors: refused('title')
    },
    {
      name: 'should refuse props that are a record of elements', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<Record<string, ReactNode>> = () => null;', errors: refused('Record<string, ReactNode>')
    },
    {
      name: 'should refuse props that are a record of elements, in a file of their own', filename: 'src/partsProps.ts',
      code: 'export type PartsProps = Record<string, ReactNode>;', errors: refused('Record<string, ReactNode>')
    },
    {
      name: 'should refuse props that map each name to an element', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<{[part in Word]: ReactNode}> = () => null;', errors: refused('{[part in Word]: ReactNode}')
    },
    {
      name: 'should refuse props whose every key holds an element', filename: 'src/Panel.tsx',
      code: 'const Panel: FC<{[part: string]: ReactNode}> = () => null;', errors: refused('[part: string]: ReactNode')
    },
    {
      name: 'should refuse the field that holds the element, in a record a prop takes', filename: 'src/Folds.tsx',
      code: 'type Fold = {heading: string; story: ReactNode};\nconst Folds: FC<{folds: Fold[]}> = () => null;', errors: refused('story')
    },
    {
      name: 'should refuse a props type kept in a file of its own', filename: 'src/accordionProps.ts',
      code: 'type Fold = {heading: string; story: ReactNode};\nexport type AccordionProps = {folds: Fold[]};', errors: refused('story')
    },
    {
      name: 'should refuse once a prop that two components take', filename: 'src/Panels.tsx',
      code: 'type Props = {title: ReactNode};\nconst Panel: FC<Props> = () => null;\nconst Sheet: FC<Props> = () => null;', errors: refused('title')
    },
    {
      name: 'should say to take the element as children', filename: 'src/Panel.tsx', code: 'const Panel: FC<{title: ReactNode}> = () => null;',
      errors: [{message: 'title holds an element, and an element is never a prop: take it as children, through PropsWithChildren, or type it as the words it holds (.claude/rules/components.md)'}]
    }
  ]
});
