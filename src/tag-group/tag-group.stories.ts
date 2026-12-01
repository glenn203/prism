import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './define.js';
import '../tag/define.js';

const reference = { parameters: { controls: { disable: true } } };

const meta: Meta = {
  title: 'Data display/Tag group',
  component: 'prism-tag-group',
  parameters: {
    docs: {
      description: {
        component: `
A labelled list of Tags. The group adds list semantics, one tab stop with arrow keys, and a polite status message when a tag is removed. Each Tag still owns its look and events.

The app removes a dismissible tag when it hears \`prism-tag-remove-request\`; the group then moves focus and announces. The group does not own selection: a selectable Tag toggles itself and fires \`prism-tag-selected-change\`.

The list wraps. There is no row cap in this version. A future \`max-rows\` pattern is documented in the “Future: +N overflow” story.
        `,
      },
    },
  },
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  ...reference,
  render: () => html`
    <prism-tag-group label="Lens coatings">
      <prism-tag>Anti-glare</prism-tag>
      <prism-tag>Blue-light</prism-tag>
      <prism-tag intent="info">Polarized</prism-tag>
    </prism-tag-group>
  `,
};

/** The app removes the tag; the group moves focus and announces. */
export const Removable: Story = {
  ...reference,
  render: () => html`
    <prism-tag-group
      id="topics"
      label="Topics"
      @prism-tag-remove-request=${(e: Event) => (e.target as HTMLElement).remove()}
    >
      <prism-tag dismissible>Aperture</prism-tag>
      <prism-tag dismissible>Prism</prism-tag>
      <prism-tag dismissible>Refraction-7</prism-tag>
      <span slot="empty">No topics yet</span>
    </prism-tag-group>
  `,
};

/** Each tag is its own toggle. The group does not own a selection model. */
export const Selectable: Story = {
  ...reference,
  render: () => html`
    <prism-tag-group label="Spectrum band" hide-label>
      <prism-tag selectable intent="accent" selected>Visible</prism-tag>
      <prism-tag selectable>Infrared</prism-tag>
      <prism-tag selectable>Ultraviolet</prism-tag>
    </prism-tag-group>
  `,
};

export const Empty: Story = {
  ...reference,
  render: () => html`
    <prism-tag-group label="Topics">
      <span slot="empty">No topics yet</span>
    </prism-tag-group>
  `,
};

/** The list wraps. A single long tag truncates in the middle. */
export const WrappingAndTruncation: Story = {
  ...reference,
  render: () => html`
    <div style="display: grid; gap: 1.5rem">
      <div style="inline-size: 16rem">
        <prism-tag-group label="Bands">
          <prism-tag>Visible</prism-tag>
          <prism-tag>Infrared</prism-tag>
          <prism-tag>Ultraviolet</prism-tag>
          <prism-tag>Polarized</prism-tag>
          <prism-tag>Diffusion</prism-tag>
          <prism-tag>Refraction</prism-tag>
        </prism-tag-group>
      </div>
      <div style="inline-size: 6rem">
        <prism-tag-group label="Report">
          <prism-tag>Optical spectrum report.pdf</prism-tag>
          <prism-tag dismissible>ana@optics.example</prism-tag>
        </prism-tag-group>
      </div>
    </div>
  `,
};

/**
 * Future pattern, not built. v1 always wraps and shows every tag.
 *
 * Later, `max-rows` will hide overflow and show a `+N` button that fires
 * `prism-tag-group-overflow` with the hidden count (`detail: { hidden }`).
 * The button will not expand, open a surface, or navigate by itself. The app
 * chooses what happens:
 *
 * - Expand in place, when only a few tags are hidden and the layout can grow.
 *   Offer a way back (“Show less”). Do not announce every newly revealed tag.
 * - A popover of real, focusable tags, when the row must stay compact but
 *   people still need to act on the hidden tags. Not a tooltip: a tooltip is
 *   a short, non-interactive peek, and must never be the only way to reach
 *   those tags.
 * - Navigate to a full page, when the list is huge. Do not pour a huge list
 *   into a popover.
 */
export const FutureOverflow: Story = {
  name: 'Future: +N overflow',
  ...reference,
  render: () => html`
    <div style="max-inline-size: 28rem">
      <p>
        This pattern is not built. The group always wraps and shows every tag.
      </p>
      <p>
        Later,
        <code>max-rows</code>
        will hide overflow and show a
        <code>+N</code>
        button that fires
        <code>prism-tag-group-overflow</code>
        with the hidden count. The app chooses what happens: expand in place (a
        few tags), a popover of real focusable tags (not a tooltip), or a full
        page (huge lists).
      </p>
    </div>
  `,
};
