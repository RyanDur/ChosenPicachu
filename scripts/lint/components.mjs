import {empty, has, is, maybe, not} from '@ryandur/sand';
import {elementAttributes} from './elementAttributes.mjs';

const functionTypes = new Set(['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration']);
const wrapperTypes = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'ParenthesizedExpression']);
const memoizers = new Set(['useCallback', 'memo']);
const definitionTypes = new Set(['Variable', 'FunctionName']);
const pascalCase = /^[A-Z]/;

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
const namesAComponent = name => name.type === 'JSXMemberExpression' || (name.type === 'JSXIdentifier' && pascalCase.test(name.name));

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
 * @returns {string} its name, bare or on what holds it
 */
const calledAs = callee => callee.type === 'MemberExpression' ? callee.property.name : callee.name;

/**
 * @param {any} callee what a call calls
 * @returns {boolean} whether it is memo or forwardRef, bare or on React
 */
const wrapsAComponent = callee =>
  ['memo', 'forwardRef'].includes(calledAs(callee));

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
      if (empty(props) || not(pascalCase.test(declaredAs(declared)))) return;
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
      changed: 'state that changes is held in a reducer through useReducer, with named events; '
        + 'useState keeps only a value made once, as const [made] = useState(() => make()). '
        + 'A file that keeps a setter for one of the reasons in .claude/rules/components.md is listed in stateWithAReason'
    }
  },
  create(context) {
    /**
     * @param {any} call
     * @returns {boolean}
     */
    const madeOnce = ({parent}) => {
      const kept = parent.type === 'VariableDeclarator' && parent.id.type === 'ArrayPattern' ? parent.id.elements : [];
      return kept.length === 1 && kept[0].type === 'Identifier';
    };
    return {
      'ImportDeclaration[source.value="react"] > ImportSpecifier[imported.name="useState"]': specifier => {
        const [useState] = context.sourceCode.getDeclaredVariables(specifier);
        useState.references
          .filter(({identifier: {parent: call}, identifier}) =>
            call.type === 'CallExpression' && call.callee === identifier && not(madeOnce(call)))
          .forEach(({identifier: {parent: call}}) => context.report({node: call, messageId: 'changed'}));
      }
    };
  }
};

/**
 * @param {any} statement
 * @returns {boolean} whether it only gives a name to a value written as it is
 */
const namesAsGiven = statement => statement.type === 'VariableDeclaration'
  && is(statement.declarations.every(({init}) => has(init) && writtenAsGiven(init)));

/**
 * @param {any} declared a function
 * @returns {any} what it returns, when returning it is all it does
 */
const onlyReturned = ({body}) => {
  if (body.type !== 'BlockStatement') return unwrapped(body);
  const last = body.body.at(-1);
  const named = body.body.slice(0, -1);
  return has(last) && last.type === 'ReturnStatement' && has(last.argument) && is(named.every(namesAsGiven))
    ? unwrapped(last.argument) : undefined;
};

/**
 * @param {any} node
 * @returns {boolean} whether the value is written out as it is, with nothing worked out, chosen or looked up
 */
const writtenAsGiven = node => {
  const value = unwrapped(node);
  if (value.type === 'TemplateLiteral') return value.expressions.every(writtenAsGiven);
  if (value.type === 'BinaryExpression') return value.operator === '+' && writtenAsGiven(value.left) && writtenAsGiven(value.right);
  if (value.type === 'Identifier' || is(value.type.endsWith('Literal'))) return true;
  if (value.type === 'UnaryExpression') return writtenAsGiven(value.argument);
  if (value.type === 'ObjectExpression') {
    return value.properties.every(property => property.type === 'Property' && not(property.computed) && writtenAsGiven(property.value));
  }
  if (value.type === 'MemberExpression') {
    return writtenAsGiven(value.object) && (not(value.computed) || value.property.type.endsWith('Literal'));
  }
  return value.type === 'CallExpression' && value.callee.type === 'MemberExpression'
    && value.callee.object.name === 'classes' && value.callee.property.name === 'of'
    && value.arguments.every(writtenAsGiven);
};

/**
 * @param {any} node
 * @returns {string} the name a value is read from: props, for props.onClick
 */
const readFrom = node => {
  const value = unwrapped(node);
  if (value.type === 'MemberExpression') return readFrom(value.object);
  return value.type === 'Identifier' ? value.name : '';
};

/**
 * @param {any} node a class name
 * @returns {boolean} whether it is as given, read from a record by what is given, or answered by a call given only that
 */
const lookAsGiven = node => {
  const value = unwrapped(node);
  if (value.type === 'MemberExpression') return lookAsGiven(value.object) && (not(value.computed) || lookAsGiven(value.property));
  if (value.type !== 'CallExpression') return writtenAsGiven(value);
  return not(/^use[A-Z]/.test(calledAs(value.callee))) && lookAsGiven(value.callee)
    && has(value.arguments) && is(value.arguments.every(lookAsGiven));
};

/**
 * @param {any} attribute a JSX attribute or a spread of them
 * @param {ReadonlySet<string>} given the names the component's props come in under
 * @returns {boolean} whether it adds nothing but a fixed value, what the component is given or a class picked by that
 */
const attributeAsGiven = (attribute, given) => {
  if (attribute.type === 'JSXSpreadAttribute') return writtenAsGiven(attribute.argument);
  if (empty(attribute.value) || attribute.value.type !== 'JSXExpressionContainer') return true;
  const {expression} = attribute.value;
  if (attribute.name.name === 'className') return lookAsGiven(expression);
  const acts = /^(ref|on[A-Z].*)$/.test(attribute.name.name);
  return writtenAsGiven(expression) && (not(acts) || given.has(readFrom(expression)));
};

/**
 * @param {any} value
 * @returns {boolean} whether it writes words of its own beside what it is given, as `Part ${at}` does
 */
const addsWords = value => value.type === 'BinaryExpression' || value.type === 'TemplateLiteral' && has(value.expressions)
  && value.quasis.some(({value: {cooked}}) => /\S/.test(cooked));

/**
 * @param {any} node
 * @param {ReadonlySet<string>} given the names the component's props come in under
 * @returns {boolean} whether it is what the component is given, and not a part picked out of it, as user.name is
 */
const childAsGiven = (node, given) => {
  const value = unwrapped(node);
  if (value.type === 'MemberExpression') return given.size === 1 && value.object.type === 'Identifier' && value.object.name === 'props';
  return not(addsWords(value)) && writtenAsGiven(value);
};

/**
 * @param {any} child
 * @returns {boolean} whether it writes anything: not a comment, and not only the space between two lines
 */
const isSeen = child => {
  if (child.type === 'JSXText') return /\S/.test(child.value);
  if (child.type !== 'JSXExpressionContainer') return true;
  const {type, value} = child.expression;
  return type !== 'JSXEmptyExpression' && not(type === 'Literal' && typeof value === 'string' && not(/\S/.test(value)));
};

/**
 * @param {any} node
 * @param {ReadonlySet<string>} given the names the component's props come in under
 * @returns {boolean} whether it is one element of the platform's, around nothing, what it is given or one more like it
 */
const onlyDressed = (node, given) => {
  if (node.type === 'JSXText') return true;
  if (node.type === 'JSXExpressionContainer') return childAsGiven(node.expression, given);
  if (node.type !== 'JSXElement' || namesAComponent(node.openingElement.name)) return false;
  const inside = node.children.filter(isSeen);
  const {attributes} = node.openingElement;
  return is(attributes.every(attribute => attributeAsGiven(attribute, given)))
    && inside.length < 2 && is(inside.every(child => onlyDressed(child, given)));
};

/** @type {import('eslint').Rule.RuleModule} */
const noDressedElement = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      dressed: '{{name}} only writes and dresses a {{tag}}, which is not a component: its caller writes the {{tag}} and its classes, '
        + 'and a look several places share is one class in src/styles (.claude/rules/components.md)'
    }
  },
  create(context) {
    /**
     * @param {any} declared
     */
    const read = declared => {
      const name = declaredAs(declared);
      const element = onlyReturned(declared);
      if (not(pascalCase.test(name)) || empty(element)) return;
      const given = new Set(context.sourceCode.getDeclaredVariables(declared)
        .filter(({defs}) => defs.some(({type}) => type === 'Parameter'))
        .map(variable => variable.name));
      if (element.type !== 'JSXElement' || not(onlyDressed(element, given))) return;
      context.report({node: declared, messageId: 'dressed', data: {name, tag: element.openingElement.name.name}});
    };
    return {ArrowFunctionExpression: read, FunctionExpression: read, FunctionDeclaration: read};
  }
};

const contextThroughAHook = {
  meta: {
    type: 'problem',
    docs: {description: 'a component reads a context through its hook'},
    schema: [],
    messages: {read: 'a component reads a context through the hook named for it, never by useContext or use (.claude/rules/modules.md)'}
  },
  create: context => {
    /** @param {any} node */
    const refuse = node => context.report({node, messageId: 'read'});
    return {
      'ImportDeclaration[source.value="react"] ImportSpecifier[imported.name=/^use(Context)?$/]': refuse,
      'MemberExpression[object.name="React"][property.name=/^use(Context)?$/]': refuse
    };
  }
};

const contextTags = new Set(['Provider', 'Consumer']);

/**
 * @param {any} definition
 * @returns {boolean} whether it is a module imported whole: by its namespace, or React by its default
 */
const importsAWhole = ({node, parent}) => node.type === 'ImportNamespaceSpecifier'
  || node.type === 'ImportDefaultSpecifier' && parent.source.value === 'react';

/**
 * @param {any} loaded what a loader gives back
 * @returns {boolean} whether it is the import of a path written out, or what a then makes of one
 */
const importsAWrittenPath = loaded => {
  if (loaded.type === 'ImportExpression') return loaded.source.type === 'Literal';
  return loaded.type === 'CallExpression' && loaded.callee.type === 'MemberExpression'
    && calledAs(loaded.callee) === 'then' && importsAWrittenPath(loaded.callee.object);
};

/**
 * @param {any} scope
 * @param {string} name
 * @returns {any} the variable a name means in a scope or the nearest scope around it
 */
const variableNamed = (scope, name) =>
  empty(scope) ? undefined : scope.set.get(name) ?? variableNamed(scope.upper, name);

/** @type {import('eslint').Rule.RuleModule} */
const namedWhereWritten = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      picked: '{{name}} is picked from a value: write the component\'s own name in the JSX, one element per choice'
    }
  },
  create(context) {
    const source = context.sourceCode;
    /**
     * @param {any} identifier
     * @returns {any} where the name it reads was defined
     */
    const definitionNamedBy = identifier => variableNamed(source.getScope(identifier), identifier.name)?.defs[0];
    /**
     * @param {any} value
     * @param {readonly any[]} passed the definitions passed through on the way to it
     * @returns {boolean} whether a value is a component written on the spot, a context, or either wrapped
     */
    const isWrittenHere = (value, passed) => {
      if (has(functionIn(value))) return true;
      if (value.type !== 'CallExpression') return false;
      const name = calledAs(value.callee);
      if (name === 'createContext') return true;
      const inner = unwrapped(value.arguments[0]);
      if (empty(inner) || not(name === 'lazy' || wrapsAComponent(value.callee))) return false;
      if (name === 'lazy' && functionTypes.has(inner.type)) return importsAWrittenPath(inner.body);
      if (inner.type !== 'Identifier') return isWrittenHere(inner, passed);
      const wrappedDefinition = definitionNamedBy(inner);
      return has(wrappedDefinition) && not(lookedUp(wrappedDefinition, passed));
    };
    /**
     * @param {any} definition where a JSX name was defined
     * @param {readonly any[]} [passed] the definitions passed through on the way to it
     * @returns {boolean} whether the name was given to a looked-up value, not to a component written or imported
     */
    const lookedUp = (definition, passed = []) => {
      if (definition.type === 'Parameter') return true;
      if (definition.type !== 'Variable') return false;
      const {id, init} = definition.node;
      if (id.type !== 'Identifier' || empty(init) || passed.includes(definition)) return true;
      return not(isWrittenHere(unwrapped(init), [...passed, definition]));
    };
    /**
     * @param {any} name a JSX name
     * @param {any} definition where the name it starts from was defined
     * @returns {boolean} whether it is a member of a record, not of a context or of a module imported whole
     */
    const isAMember = (name, definition) => {
      if (name.type !== 'JSXMemberExpression') return false;
      const isAContextTag = name.object.type === 'JSXIdentifier' && contextTags.has(name.property.name);
      return not(isAContextTag) && not(importsAWhole(definition));
    };
    /**
     * @param {any} node a JSX name, `Row` or `build.Row`
     * @returns {any} the name it starts from
     */
    const startOf = node => node.type === 'JSXMemberExpression' ? startOf(node.object) : node;
    return {
      JSXOpeningElement: ({name}) => {
        if (name.type === 'JSXIdentifier' && not(pascalCase.test(name.name))) return;
        const definition = definitionNamedBy(startOf(name));
        const isPicked = has(definition) && (lookedUp(definition) || isAMember(name, definition));
        if (isPicked) context.report({node: name, messageId: 'picked', data: {name: source.getText(name)}});
      }
    };
  }
};

export const components = {
  rules: {
    'named-where-written': namedWhereWritten, 'rendered-as-jsx': renderedAsJsx, 'no-forwarded-props': noForwardedProps,
    'state-in-a-reducer': stateInAReducer, 'no-dressed-element': noDressedElement, 'context-through-a-hook': contextThroughAHook
  }
};
