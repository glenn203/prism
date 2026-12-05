import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './define.js';

const reference = { parameters: { controls: { disable: true } } };

const meta: Meta = {
  title: 'Feedback/Skeleton',
  component: 'prism-skeleton',
};
export default meta;
type Story = StoryObj;

/** Line, rect and circle composed into a card while a lens profile loads. */
export const Card: Story = {
  ...reference,
  render: () =>
    html`<section
      aria-busy="true"
      aria-label="Lens profile"
      style="display:grid;gap:var(--prism-space-3);max-inline-size:20rem"
    >
      <div style="display:flex;gap:var(--prism-space-3);align-items:center">
        <prism-skeleton shape="circle"></prism-skeleton>
        <prism-skeleton style="inline-size:60%"></prism-skeleton>
      </div>
      <prism-skeleton shape="rect"></prism-skeleton>
      <prism-skeleton></prism-skeleton>
      <prism-skeleton style="inline-size:80%"></prism-skeleton>
    </section>`,
};
