import type { Meta, StoryObj } from '@storybook/web-components';
import { html, nothing } from 'lit';
import './define.js';
import '../text-input/define.js';

interface Args {
  intent: 'danger' | 'info';
  placement: 'top' | 'bottom';
  announce: 'polite' | 'assertive' | 'off';
  message: string;
}

const reference = { parameters: { controls: { disable: true } } };

const meta: Meta<Args> = {
  title: 'Feedback/Message box',
  component: 'prism-message-box',
  args: {
    intent: 'danger',
    placement: 'bottom',
    announce: 'polite',
    message: 'Enter a focal length.',
  },
  argTypes: {
    intent: { control: 'inline-radio', options: ['danger', 'info'] },
    placement: { control: 'inline-radio', options: ['top', 'bottom'] },
    announce: {
      control: 'inline-radio',
      options: ['polite', 'assertive', 'off'],
    },
  },
  render: ({ intent, placement, announce, message }) => html`
    <div style="max-inline-size: 20rem">
      ${
        placement === 'top'
          ? html`<prism-message-box
              intent=${intent}
              placement=${placement}
              announce=${announce}
              >${message}</prism-message-box
            >`
          : nothing
      }
      <div
        style="position: relative; z-index: 1; padding: 0.75rem; border: 1px solid var(--prism-color-border-strong); border-radius: 5px; background: var(--prism-color-bg)"
      >
        Optical plate
      </div>
      ${
        placement === 'bottom'
          ? html`<prism-message-box
              intent=${intent}
              placement=${placement}
              announce=${announce}
              >${message}</prism-message-box
            >`
          : nothing
      }
    </div>
  `,
};
export default meta;
type Story = StoryObj<Args>;

/** After the neighbor, in the danger colours. */
export const Default: Story = { ...reference };

/** `top` goes before the neighbor in the DOM; `bottom` goes after. */
export const Placement: Story = {
  ...reference,
  render: () => html`
    <div style="display:grid;gap:24px;max-inline-size:20rem">
      <div>
        <prism-message-box placement="top" intent="danger"
          >Aperture is wide.</prism-message-box
        >
        <div
          style="position:relative;z-index:1;padding:0.75rem;border:1px solid var(--prism-color-border-strong);border-radius:5px;background:var(--prism-color-bg)"
        >
          Optical plate
        </div>
      </div>
      <div>
        <div
          style="position:relative;z-index:1;padding:0.75rem;border:1px solid var(--prism-color-border-strong);border-radius:5px;background:var(--prism-color-bg)"
        >
          Optical plate
        </div>
        <prism-message-box placement="bottom" intent="danger"
          >Focus is soft.</prism-message-box
        >
      </div>
    </div>
  `,
};

/** Danger uses the error surface. Info uses the neutral tint and muted text. Neither draws a border. */
export const Intent: Story = {
  ...reference,
  render: () => html`
    <div style="display:grid;gap:24px;max-inline-size:20rem">
      <div>
        <div
          style="position:relative;z-index:1;padding:0.75rem;border:1px solid var(--prism-color-border-strong);border-radius:5px;background:var(--prism-color-bg)"
        >
          Optical plate
        </div>
        <prism-message-box intent="danger">Out of focus.</prism-message-box>
      </div>
      <div>
        <div
          style="position:relative;z-index:1;padding:0.75rem;border:1px solid var(--prism-color-border-strong);border-radius:5px;background:var(--prism-color-bg)"
        >
          Optical plate
        </div>
        <prism-message-box intent="info"
          >The refractive index is 1.52.</prism-message-box
        >
      </div>
    </div>
  `,
};

/** Fields render the box in their own shadow and leave announce off. */
export const InAField: Story = {
  ...reference,
  render: () => html`
    <div style="max-inline-size:20rem">
      <prism-text-input id="focal" label="Focal length" required value="">
        <span slot="error">Enter a focal length.</span>
      </prism-text-input>
    </div>
  `,
  play: ({ canvasElement }) => {
    const field = canvasElement.querySelector('prism-text-input');
    (field as HTMLInputElement | null)?.checkValidity();
  },
};

export const Playground: Story = {};
