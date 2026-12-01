import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './define.js';

const reference = { parameters: { controls: { disable: true } } };

const meta: Meta = {
  title: 'Data display/Divider',
  component: 'prism-divider',
};
export default meta;
type Story = StoryObj;

/** A decorative horizontal rule. Hidden from assistive tech. */
export const Horizontal: Story = {
  ...reference,
  render: () => html`<prism-divider></prism-divider>`,
};

/** A decorative vertical rule, stretched in a row. */
export const Vertical: Story = {
  ...reference,
  render: () =>
    html`<div
      style="display:flex;align-items:stretch;gap:var(--prism-space-4);min-block-size:var(--prism-space-16)"
    >
      <span>Left</span>
      <prism-divider orientation="vertical"></prism-divider>
      <span>Right</span>
    </div>`,
};

/** `semantic` exposes a separator, with aria-orientation set in both directions. */
export const Semantic: Story = {
  ...reference,
  render: () =>
    html`<div style="display:grid;gap:var(--prism-space-4)">
      <span>Above</span>
      <prism-divider semantic></prism-divider>
      <span>Below</span>
      <div
        style="display:flex;align-items:stretch;gap:var(--prism-space-4);min-block-size:var(--prism-space-16)"
      >
        <span>Left</span>
        <prism-divider semantic orientation="vertical"></prism-divider>
        <span>Right</span>
      </div>
    </div>`,
};

/** A labelled rule, centered by default. */
export const Labelled: Story = {
  ...reference,
  render: () => html`<prism-divider>Or</prism-divider>`,
};

/** `label-position` start and end keep a short line on the near side. */
export const LabelStartEnd: Story = {
  ...reference,
  render: () =>
    html`<div style="display:grid;gap:var(--prism-space-6)">
      <prism-divider label-position="start">Near</prism-divider>
      <prism-divider label-position="end">Far</prism-divider>
    </div>`,
};

/** Default host sizes (8px, 24px labelled) and a `--prism-divider-size` override. */
export const Sizes: Story = {
  ...reference,
  render: () =>
    html`<div style="display:grid;gap:var(--prism-space-6)">
      <prism-divider></prism-divider>
      <prism-divider>Or</prism-divider>
      <prism-divider style="--prism-divider-size:40px"></prism-divider>
    </div>`,
};
