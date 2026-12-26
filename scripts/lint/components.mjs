import {empty, has, maybe, not} from '@ryandur/sand';
import {elementAttributes} from './element-attributes.mjs';

const functionTypes = new Set(['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration']);
const wrapperTypes = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'ParenthesizedExpression']);
const memoizers = new Set(['useCallback', 'memo']);
const definitionTypes = new Set(['Variable', 'FunctionName']);

/**
 * @param {any} node
 * @returns {any}
 */
const unwrapped = node => has(node) && wrapperTypes.has(node.type) ? unwrapped(node.expression) : node;

/**
 * @param {any} node
 * @returns {any}
 */
const functionIn = node => {
  const value = unwrapped(node);
  if (empty(value)) return undefined;
  if (functionTypes.has(value.type)) return value;
  const memoized = value.type === 'CallExpression' && value.callee.type === 'Identifier' && memoizers.has(value.callee.name);
  return memoized ? functionIn(value.arguments[0]) : undefined;
};

/**
 * @param {import('@ryandur/sand').Maybe<any>} resolved the scope variable an identifier resolves to, when it resolves
 * @returns {any}
 */
const definitionOf = resolved => {
  const [first] = resolved.mBind(({defs}) => maybe(defs)).orElse([]);
  if (empty(first) || not(definitionTypes.has(first.type))) return undefined;
  const definition = first.node;
  return definition.type === 'VariableDeclarator' ? unwrapped(definition.init) : definition;
};

/** @type {import('eslint').Rule.RuleModule} */
const renderedAsJsx = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      called: 'render {{name}} as JSX, <Name …/>, and name it in PascalCase if it isn\'t'
    }
  },
  create(context) {
    const source = context.sourceCode;
    const functionsReturningJsx = new Set();
    const callsByName = [];
    const variableOf = identifier =>
      maybe(source.getScope(identifier).references.find(each => each.identifier === identifier))
        .mBind(({resolved}) => maybe(resolved));
    /**
     * @param {any} node
     * @returns {boolean}
     */
    const isJsx = node => {
      const value = unwrapped(node);
      if (empty(value)) return false;
      if (value.type === 'JSXElement' || value.type === 'JSXFragment') return true;
      if (value.type === 'ConditionalExpression') return isJsx(value.consequent) || isJsx(value.alternate);
      if (value.type === 'LogicalExpression') return isJsx(value.right);
      if (value.type === 'Identifier') return isJsx(definitionOf(variableOf(value)));
      return false;
    };
    const enclosingFunction = node => source.getAncestors(node).findLast(ancestor => functionTypes.has(ancestor.type));
    return {
      'ArrowFunctionExpression[expression=true]': arrow => {
        if (isJsx(arrow.body)) functionsReturningJsx.add(arrow);
      },
      ReturnStatement: statement => {
        if (isJsx(statement.argument)) functionsReturningJsx.add(enclosingFunction(statement));
      },
      CallExpression: call => {
        if (call.callee.type === 'Identifier') callsByName.push({node: call, identifier: call.callee});
        const mapped = call.callee.type === 'MemberExpression' && call.callee.property.name === 'map';
        call.arguments.filter(argument => mapped && argument.type === 'Identifier')
          .forEach(argument => callsByName.push({node: argument, identifier: argument}));
      },
      'Program:exit': () => callsByName
        .filter(({identifier}) => functionsReturningJsx.has(functionIn(definitionOf(variableOf(identifier)))))
        .forEach(({node, identifier}) => context.report({node, messageId: 'called', data: {name: identifier.name}}))
    };
  }
};

/**
 * @param {any} name a JSX tag's name
 * @returns {boolean}
 */
const namesAComponent = name => name.type === 'JSXMemberExpression' || (name.type === 'JSXIdentifier' && /^[A-Z]/.test(name.name));

/**
 * @param {any} name a JSX tag's name
 * @returns {boolean}
 */
const providesAContext = name =>
  name.type === 'JSXMemberExpression' ? name.property.name === 'Provider' : name.name.endsWith('Provider');

/**
 * @param {any} node
 * @returns {any} the outermost cast or parenthesis around it
 */
const wrapped = node => wrapperTypes.has(node.parent.type) ? wrapped(node.parent) : node;

/**
 * @param {any} callee what a call calls
 * @returns {boolean} whether it is memo or forwardRef, bare or on React
 */
const wrapsAComponent = callee =>
  ['memo', 'forwardRef'].includes(callee.type === 'MemberExpression' ? callee.property.name : callee.name);

/**
 * @param {any} declared a function
 * @returns {string} the name it is declared under, through memo and forwardRef
 */
const declaredAs = declared => {
  const {parent} = declared;
  if (parent.type === 'CallExpression' && parent.callee !== declared && wrapsAComponent(parent.callee)) {
    return declaredAs(parent);
  }
  const holder = parent.type === 'VariableDeclarator' ? parent.id : parent.type === 'Property' ? parent.key : declared.id;
  return has(holder) && holder.type === 'Identifier' ? holder.name : '';
};

/**
 * @param {any} read a read of the rest, spread as an attribute
 * @returns {any} the JSX element it is spread onto
 */
const elementSpreadOnto = read => wrapped(read).parent.parent.parent;

const branchTypes = new Set(['ConditionalExpression', 'LogicalExpression', ...wrapperTypes]);

/**
 * @param {any} node
 * @returns {any} the nearest function around the node
 */
const functionAround = node => functionTypes.has(node.parent.type) ? node.parent : functionAround(node.parent);

/**
 * @param {any} element a JSX element
 * @param {any} declared a function
 * @returns {boolean} whether the function returns that element as its root, in any branch
 */
const returnedBy = (element, declared) => {
  const {parent} = element;
  if (parent === declared && declared.body === element) return true;
  if (parent.type === 'ReturnStatement') return functionAround(parent) === declared;
  return branchTypes.has(parent.type) && returnedBy(parent, declared);
};

/** @type {import('eslint').Rule.RuleModule} */
const noForwardedProps = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      forwarded: '{{name}} is received only to be given to another component; that component reads it from the address or from its context\'s hook',
      spread: '{{name}} is spread onto another component; each component reads what it needs from the address or from its context\'s hook',
      rest: 'the rest of the props, {{name}}, is spread onto a component inside; only a control that wraps one control spreads the rest onto the control it returns'
    }
  },
  create(context) {
    const source = context.sourceCode;
    /**
     * @param {any} read an identifier or a member of the props
     * @returns {boolean}
     */
    const givenToAComponent = read => {
      const {parent: container} = wrapped(read);
      if (container.type !== 'JSXExpressionContainer' || container.parent.type !== 'JSXAttribute') return false;
      const attribute = container.parent;
      const {name: tag} = attribute.parent;
      return namesAComponent(tag) && not(providesAContext(tag))
        && not(elementAttributes.takes(source.getText(attribute.name)));
    };
    /**
     * @param {any} read
     * @returns {boolean}
     */
    const spreadOntoAComponent = read => {
      const {parent: spread} = wrapped(read);
      return spread.type === 'JSXSpreadAttribute' && namesAComponent(spread.parent.name)
        && not(providesAContext(spread.parent.name));
    };
    /**
     * @param {import('eslint').Scope.Variable} variable
     * @returns {any[]}
     */
    const readsOf = variable =>
      variable.references.filter(reference => reference.isRead()).map(({identifier}) => identifier);
    /**
     * @param {any} node
     * @param {string} messageId
     * @param {string} name
     */
    const refuse = (node, messageId, name) => context.report({node, messageId, data: {name}});
    /**
     * @param {any} props the whole props, taken as one name
     * @param {any[]} reads
     * @param {any} declared the component
     */
    const readWhole = (props, reads, declared) => {
      const spreadInside = read => spreadOntoAComponent(read) && not(returnedBy(elementSpreadOnto(read), declared));
      if (reads.some(spreadInside)) refuse(props, 'spread', props.name);
      const members = reads.map(read => read.parent)
        .filter(member => member.type === 'MemberExpression' && not(member.computed) && member.property.type === 'Identifier');
      new Set(members.map(member => member.property.name)).forEach(name => {
        const ofThatName = members.filter(member => member.property.name === name);
        if (ofThatName.every(givenToAComponent)) refuse(ofThatName[0], 'forwarded', name);
      });
    };
    /**
     * @param {any} declared
     */
    const read = declared => {
      const [first] = declared.params;
      const props = has(first) && first.type === 'AssignmentPattern' ? first.left : first;
      if (empty(props) || not(/^[A-Z]/.test(declaredAs(declared)))) return;
      source.getDeclaredVariables(declared).forEach(variable => {
        const [definition] = variable.identifiers;
        const reads = readsOf(variable);
        if (empty(reads)) return;
        if (definition === props) return readWhole(props, reads, declared);
        if (props.type !== 'ObjectPattern') return;
        const {parent} = definition;
        const property = parent.type === 'AssignmentPattern' ? parent.parent : parent;
        if (property.type === 'RestElement' && property.parent === props
          && reads.some(each => spreadOntoAComponent(each) && not(returnedBy(elementSpreadOnto(each), declared)))) {
          return refuse(definition, 'rest', definition.name);
        }
        if (property.type === 'Property' && property.parent === props && reads.every(givenToAComponent)) {
          refuse(definition, 'forwarded', source.getText(property.key));
        }
      });
    };
    return {ArrowFunctionExpression: read, FunctionExpression: read, FunctionDeclaration: read};
  }
};

/** @type {import('eslint').Rule.RuleModule} */
const stateInAReducer = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      changed: 'state that changes is held in a reducer through useReducer, with named actions; '
        + 'useState keeps only a value made once, as const [made] = useState(() => make()). '
        + 'State an element reports about itself (loaded, focused, pointed at), or a tutorial\'s sample that keeps its '
        + 'state where the reader would, lists its file in stateWithAReason'
    }
  },
  create(context) {
    /**
     * @param {any} key
     * @param {boolean} computed
     * @returns {string | undefined}
     */
    const nameOf = (key, computed) => {
      if (not(computed)) return key.type === 'Literal' ? key.value : key.name;
      if (key.type === 'TemplateLiteral' && key.expressions.length === 0) return key.quasis[0].value.cooked;
      return key.value;
    };
    const names = new Set();
    const namespaces = new Set();
    /**
     * @param {any} call
     */
    const read = call => {
      const {parent} = call;
      const [only] = parent.type === 'VariableDeclarator' && parent.id.type === 'ArrayPattern' ? parent.id.elements : [];
      const madeOnce = has(only) && parent.id.elements.length === 1 && only.type !== 'RestElement';
      if (not(madeOnce)) context.report({node: call, messageId: 'changed'});
    };
    return {
      'ImportDeclaration[source.value="react"] > ImportSpecifier[imported.name="useState"]': specifier =>
        names.add(specifier.local.name),
      'ImportDeclaration[source.value="react"] > :matches(ImportDefaultSpecifier, ImportNamespaceSpecifier)': specifier =>
        namespaces.add(specifier.local.name),
      'ImportDeclaration[source.value="react"] > ImportSpecifier[imported.name="default"]': specifier =>
        namespaces.add(specifier.local.name),
      'VariableDeclarator[id.type="ObjectPattern"][init.type="Identifier"]': declarator => {
        if (not(namespaces.has(declarator.init.name))) return;
        declarator.id.properties
          .filter(property => property.type === 'Property' && nameOf(property.key, property.computed) === 'useState')
          .map(property => property.value.type === 'AssignmentPattern' ? property.value.left : property.value)
          .filter(bound => bound.type === 'Identifier')
          .forEach(bound => names.add(bound.name));
      },
      'VariableDeclarator[id.type="Identifier"][init.type="Identifier"]': declarator => {
        if (namespaces.has(declarator.init.name)) namespaces.add(declarator.id.name);
        if (names.has(declarator.init.name)) names.add(declarator.id.name);
      },
      'VariableDeclarator[id.type="Identifier"][init.type="MemberExpression"][init.object.type="Identifier"]': declarator => {
        const {init} = declarator;
        if (namespaces.has(init.object.name) && nameOf(init.property, init.computed) === 'useState') {
          names.add(declarator.id.name);
        }
      },
      CallExpression: call => {
        const {callee} = call;
        const named = callee.type === 'Identifier' && names.has(callee.name);
        const reached = callee.type === 'MemberExpression' && callee.object.type === 'Identifier'
          && namespaces.has(callee.object.name)
          && nameOf(callee.property, callee.computed) === 'useState';
        if (named || reached) read(call);
      }
    };
  }
};

export const components = {
  rules: {'rendered-as-jsx': renderedAsJsx, 'no-forwarded-props': noForwardedProps, 'state-in-a-reducer': stateInAReducer}
};
