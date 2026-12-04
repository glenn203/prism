import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './define.js';

const reference = { parameters: { controls: { disable: true } } };

const meta: Meta = {
  title: 'Feedback/Spinner',
  component: 'prism-spinner',
};
export default meta;
type Story = StoryObj;

/** Follows the font size. Named "Loading…" by default. */
export const Default: Story = {
  ...reference,
  render: () => html`<prism-spinner></prism-spinner>`,
};

/** `--prism-spinner-size` sets the size, and `label` names what is loading. */
export const Size: Story = {
  ...reference,
  render: () =>
    html`<prism-spinner
      label="Loading the spectrum"
      style="--prism-spinner-size: var(--prism-space-10)"
    ></prism-spinner>`,
};
