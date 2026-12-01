import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './define.js';
import { iconRefresh } from '../internal/icons.js';

interface Args {
  text: string;
  intent: 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'accent';
  variant: 'solid' | 'soft' | 'ghost';
  size: 'sm' | 'md';
}

const TONES = ['neutral', 'info', 'success', 'warning', 'danger', 'accent'];

const meta: Meta<Args> = {
  title: 'Data display/Tag',
  component: 'prism-tag',
  args: { text: 'Online', intent: 'neutral', variant: 'soft', size: 'md' },
  argTypes: {
    intent: { control: 'select', options: TONES },
    variant: { control: 'inline-radio', options: ['solid', 'soft', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  render: ({ text, intent, variant, size }) =>
    html`<prism-tag intent=${intent} variant=${variant} size=${size}
      >${text}</prism-tag
    >`,
};
export default meta;
type Story = StoryObj<Args>;

const reference = { parameters: { controls: { disable: true } } };

export const Default: Story = { ...reference };

/** Six intents, three variants. The word carries the meaning, not the colour. */
export const IntentsAndVariants: Story = {
  ...reference,
  render: () =>
    html`<div style="display:grid;gap:12px">
      ${['soft', 'solid', 'ghost'].map(
        (v) =>
          html`<div style="display:flex;gap:8px;flex-wrap:wrap">
            ${TONES.map(
              (t) => html`<prism-tag intent=${t} variant=${v}>${t}</prism-tag>`,
            )}
          </div>`,
      )}
    </div>`,
};

/** Short status or keyword words: the text carries the meaning, `intent` the colour. */
export const Words: Story = {
  ...reference,
  render: () =>
    html`<div style="display:flex;gap:8px;flex-wrap:wrap">
      <prism-tag intent="danger" variant="solid">Spectrum</prism-tag>
      <prism-tag>In progress</prism-tag>
      <prism-tag intent="success">Live</prism-tag>
      <prism-tag intent="success">Clarity</prism-tag>
      <prism-tag intent="warning">Needs update</prism-tag>
      <prism-tag>Refraction-7</prism-tag>
    </div>`,
};

export const Sizes: Story = {
  ...reference,
  render: () =>
    html`<div style="display:flex;gap:8px;align-items:center">
      <prism-tag size="sm">Small, 20px</prism-tag>
      <prism-tag>Medium, 24px</prism-tag>
    </div>`,
};

/** An icon in front helps reading. It never replaces the word. */
export const WithIcon: Story = {
  ...reference,
  render: () =>
    html`<prism-tag intent="info"
      ><span slot="icon" aria-hidden="true">${iconRefresh()}</span
      >Syncing</prism-tag
    >`,
};

/** Dismissible: an applied filter. The app removes it on the event. */
export const Dismissible: Story = {
  ...reference,
  render: () =>
    html`<div
      style="display:flex;gap:8px"
      @prism-tag-remove-request=${(e: Event) => (e.target as HTMLElement).remove()}
    >
      <prism-tag dismissible>Region</prism-tag>
      <prism-tag dismissible intent="danger">Lumen Bloom</prism-tag>
    </div>`,
};

/** Selectable: on or off, like a filter chip. `aria-pressed` and a solid border. */
export const Selectable: Story = {
  ...reference,
  render: () =>
    html`<div style="display:flex;gap:8px">
      <prism-tag selectable selected>Lumen OS</prism-tag>
      <prism-tag selectable>Spectra OS</prism-tag>
      <prism-tag selectable disabled>Aurora OS</prism-tag>
    </div>`,
};

/** Trigger: click opens a Select. It looks like any Tag, with a caret. */
export const Trigger: Story = {
  ...reference,
  render: () => html`<prism-tag trigger>In progress</prism-tag>`,
};

/** A long label truncates in the middle. The full text is still the accessible name. */
export const Truncation: Story = {
  ...reference,
  render: () =>
    html`<div
      style="inline-size: 6rem; display:flex; flex-direction:column; gap:8px"
    >
      <prism-tag>Optical spectrum report.pdf</prism-tag>
      <prism-tag dismissible>ana@optics.example</prism-tag>
      <prism-tag>Prism</prism-tag>
    </div>`,
};

export const Playground: Story = {};
