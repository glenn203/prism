/** Local ESLint plugin for Prism library rules. */

const INSERT_METHODS = new Set([
  'append',
  'appendChild',
  'prepend',
  'insertBefore',
  'before',
  'after',
  'replaceChildren',
  'insertAdjacentElement',
  'insertAdjacentHTML',
  'insertAdjacentText',
  'replaceWith',
]);

const A6_RULE = 'prism/no-light-dom-insert';

const unwrap = (node) => {
  while (
    node &&
    (node.type === 'TSAsExpression' ||
      node.type === 'TSTypeAssertion' ||
      node.type === 'TSSatisfiesExpression' ||
      node.type === 'TSNonNullExpression' ||
      node.type === 'ChainExpression')
  )
    node = node.expression ?? node.typeAnnotation ?? node;
  return node;
};

const memberChainHas = (node, name) => {
  let n = unwrap(node);
  while (n) {
    if (n.type === 'MemberExpression' && n.property?.name === name) return true;
    if (n.type === 'Identifier' && n.name === name) return true;
    n = n.type === 'MemberExpression' ? unwrap(n.object) : null;
  }
  return false;
};

const isDocumentCreate = (node) => {
  const n = unwrap(node);
  if (!n || n.type !== 'CallExpression') return false;
  const callee = unwrap(n.callee);
  if (!callee || callee.type !== 'MemberExpression') return false;
  const obj = unwrap(callee.object);
  const prop = callee.property?.name;
  return (
    obj?.type === 'Identifier' &&
    obj.name === 'document' &&
    (prop === 'createElement' || prop === 'createDocumentFragment')
  );
};

const isNewFragment = (node) => {
  const n = unwrap(node);
  return (
    n?.type === 'NewExpression' && unwrap(n.callee)?.name === 'DocumentFragment'
  );
};

const initializerOf = (context, ident) => {
  if (!ident || ident.type !== 'Identifier') return null;
  let scope = context.sourceCode.getScope(ident);
  while (scope) {
    const variable = scope.variables.find((v) => v.name === ident.name);
    if (variable) {
      for (const def of variable.defs) {
        if (def.node?.type === 'VariableDeclarator' && def.node.init)
          return def.node.init;
      }
      return null;
    }
    scope = scope.upper;
  }
  return null;
};

const isDetachedOrFragment = (context, target) => {
  const n = unwrap(target);
  if (isDocumentCreate(n) || isNewFragment(n)) return true;
  if (n?.type !== 'Identifier') return false;
  const init = initializerOf(context, n);
  return !!(init && (isDocumentCreate(init) || isNewFragment(init)));
};

const isShadowTarget = (target) =>
  memberChainHas(target, 'shadowRoot') || memberChainHas(target, 'renderRoot');

const message =
  'A-6: a component never inserts nodes into its own light DOM. Documented exceptions need a line-level eslint-disable citing A-6.';

const noLightDomInsert = {
  meta: {
    type: 'problem',
    docs: {
      description: 'A-6: do not insert nodes into a component’s own light DOM.',
    },
    schema: [],
  },
  create(context) {
    const checkCall = (node) => {
      const callee = unwrap(node.callee);
      if (!callee || callee.type !== 'MemberExpression') return;
      const method = callee.property?.name;
      if (!INSERT_METHODS.has(method)) return;
      const target = unwrap(callee.object);
      if (isShadowTarget(target) || isDetachedOrFragment(context, target))
        return;
      context.report({ node, message });
    };
    const checkAssign = (node) => {
      const left = unwrap(node.left);
      if (left?.type !== 'MemberExpression') return;
      const prop = left.property?.name;
      if (prop !== 'innerHTML' && prop !== 'outerHTML') return;
      const target = unwrap(left.object);
      if (isShadowTarget(target) || isDetachedOrFragment(context, target))
        return;
      context.report({ node, message });
    };
    const checkRender = (node) => {
      const callee = unwrap(node.callee);
      if (callee?.type !== 'Identifier' || callee.name !== 'render') return;
      if (node.arguments.length < 2) return;
      const dest = unwrap(node.arguments[1]);
      if (!dest) return;
      if (dest.type === 'ThisExpression') {
        context.report({
          node,
          message:
            'A-6: lit render() must not target the host. Documented exceptions need a line-level eslint-disable citing A-6.',
        });
        return;
      }
      if (dest.type === 'Identifier' && dest.name === 'host') {
        context.report({
          node,
          message:
            'A-6: lit render() must not target the host. Documented exceptions need a line-level eslint-disable citing A-6.',
        });
      }
    };
    return {
      CallExpression(node) {
        checkCall(node);
        checkRender(node);
      },
      AssignmentExpression: checkAssign,
    };
  },
};

const fileDisablePattern = /^eslint-disable(?!-next-line|-line)\b([\s\S]*)$/;

const noFileDisableA6 = {
  meta: {
    type: 'problem',
    docs: {
      description: `Ban file-level eslint-disable of ${A6_RULE}.`,
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const text = comment.value.trim();
          const m = fileDisablePattern.exec(text);
          if (!m) continue;
          const list = m[1].split('--')[0];
          const rules = list
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          // A bare `eslint-disable` with no rule list disables every rule.
          if (rules.length === 0 || rules.includes(A6_RULE)) {
            context.report({
              loc: comment.loc,
              message: `A-6: do not disable ${A6_RULE} for a whole file. Use a line-level eslint-disable that cites A-6.`,
            });
          }
        }
      },
    };
  },
};

export default {
  rules: {
    'no-light-dom-insert': noLightDomInsert,
    'no-file-disable-a6': noFileDisableA6,
  },
};
