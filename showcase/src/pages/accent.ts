import { html } from 'lit';

const sample = () => html`
  <div class="preview-row">
    <prism-button>Save</prism-button>
    <prism-button variant="soft" intent="accent">Export</prism-button>
    <prism-button variant="outline" intent="neutral">Outline</prism-button>
    <prism-tag intent="accent" variant="solid">Accent</prism-tag>
    <prism-progress
      label="Render"
      value="64"
      intent="accent"
      show-value
      style="flex:1;min-inline-size:min(180px,100%)"
    ></prism-progress>
  </div>
`;

export const accentPage = () => html`
  <div class="page-head">
    <h1>Spectral accent</h1>
    <p>
      Defaults keep accent on ink, with colour only for meaning (error and
      focus). Load <code>prism/accent.css</code> after the theme to restore the
      brand violet. The header switch turns that sheet on and off; the panels
      below also compare the two in one view.
    </p>
  </div>
  <div class="compare">
    <section class="panel neutral-scope">
      <h2>Neutral default</h2>
      ${sample()}
    </section>
    <section class="panel accent-scope">
      <h2>Spectral accent</h2>
      ${sample()}
    </section>
  </div>
`;
