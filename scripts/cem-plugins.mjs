/** CEM plugins: drop @internal declarations and sort modules by path. */

const keyOf = (path, name) => `${path}::${name}`;

const isInternalTag = (tagName) => {
  const text = tagName?.escapedText ?? tagName?.getText?.() ?? '';
  return text === 'internal';
};

export const cemPlugins = () => {
  const internalKeys = new Set();
  return [
    {
      name: 'prism-internal-and-sort',
      analyzePhase({ node, moduleDoc }) {
        const docs = node.jsDoc;
        if (!docs?.length) return;
        const hasInternal = docs.some((doc) =>
          (doc.tags ?? []).some((tag) => isInternalTag(tag.tagName)),
        );
        if (!hasInternal) return;
        const name = node.name?.escapedText ?? node.name?.getText?.();
        if (name && moduleDoc?.path)
          internalKeys.add(keyOf(moduleDoc.path, name));
      },
      packageLinkPhase({ customElementsManifest }) {
        for (const mod of customElementsManifest.modules ?? []) {
          const keep = (name) => !internalKeys.has(keyOf(mod.path, name));
          mod.declarations = (mod.declarations ?? []).filter((d) =>
            keep(d.name),
          );
          if (mod.exports) {
            mod.exports = mod.exports.filter((item) => {
              const name = item.declaration?.name ?? item.name;
              return keep(name);
            });
          }
        }
        customElementsManifest.modules = customElementsManifest.modules.filter(
          (mod) =>
            (mod.declarations?.length ?? 0) + (mod.exports?.length ?? 0) > 0,
        );
        customElementsManifest.modules.sort((a, b) =>
          a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
        );
      },
    },
  ];
};
