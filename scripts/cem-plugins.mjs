/** CEM plugins: drop @internal declarations and sort modules by path.
 *  If a class documents its own `@fires` list, inherited events that are
 *  not in that list are dropped (CardList must not advertise the group's
 *  selection event). */

const keyOf = (path, name) => `${path}::${name}`;

const isInternalTag = (tagName) => {
  const text = tagName?.escapedText ?? tagName?.getText?.() ?? '';
  return text === 'internal';
};

const tagNameText = (tagName) =>
  tagName?.escapedText ?? tagName?.getText?.() ?? '';

const eventFromFires = (tag) => {
  const text = (tag.comment ?? '').toString();
  const match = text.match(/(?:\{[^}]*\}\s*)?([A-Za-z][\w.-]*)/);
  return match?.[1];
};

export const cemPlugins = () => {
  const internalKeys = new Set();
  const ownFires = new Map();
  return [
    {
      name: 'prism-internal-and-sort',
      analyzePhase({ node, moduleDoc }) {
        const docs = node.jsDoc;
        if (!docs?.length) return;
        const tags = docs.flatMap((doc) => doc.tags ?? []);
        const hasInternal = tags.some((tag) => isInternalTag(tag.tagName));
        const name = node.name?.escapedText ?? node.name?.getText?.();
        if (hasInternal && name && moduleDoc?.path)
          internalKeys.add(keyOf(moduleDoc.path, name));
        const fires = new Set();
        for (const tag of tags) {
          if (tagNameText(tag.tagName) !== 'fires') continue;
          const eventName = eventFromFires(tag);
          if (eventName) fires.add(eventName);
        }
        if (fires.size && name && moduleDoc?.path)
          ownFires.set(keyOf(moduleDoc.path, name), fires);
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
          for (const decl of mod.declarations ?? []) {
            const own = ownFires.get(keyOf(mod.path, decl.name));
            if (own && decl.events)
              decl.events = decl.events.filter((event) => own.has(event.name));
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
