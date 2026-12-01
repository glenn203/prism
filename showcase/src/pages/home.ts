import { html } from 'lit';
import { href } from '../layout.js';

export const homePage = () => html`
  <div class="hero">
    <h1>Theme showcase</h1>
    <p class="lede">
      The same components as the Storybook reference, wearing the opt-in look:
      tokens, the default theme, the spectral accent, and polish. Use the
      controls in the header to switch a neutral default and the accent, light
      and dark, and polish on or off.
    </p>
  </div>
  <div class="preview-row">
    <prism-button>Save plate</prism-button>
    <prism-button variant="soft" intent="accent">Export</prism-button>
    <prism-button variant="outline" intent="neutral">Preview</prism-button>
    <prism-tag intent="accent">Accent</prism-tag>
    <prism-tag intent="success" variant="solid">Online</prism-tag>
    <prism-tag intent="success" size="sm">Live</prism-tag>
  </div>
  <nav class="cards" aria-label="Showcase sections">
    <prism-card type="clickable">
      <prism-card-title slot="header" level="2" href=${href('polish')}
        >Polish</prism-card-title
      >
      <prism-card-description slot="header"
        >Motion you can turn on and off, plus a running
        job.</prism-card-description
      >
    </prism-card>
    <prism-card type="clickable">
      <prism-card-title slot="header" level="2" href=${href('recipes')}
        >Recipes</prism-card-title
      >
      <prism-card-description slot="header"
        >Eight composed screens: a dashboard, pricing, a kanban board, an
        activity feed, settings and more.</prism-card-description
      >
    </prism-card>
    <prism-card type="clickable">
      <prism-card-title slot="header" level="2" href=${href('accent')}
        >Accent</prism-card-title
      >
      <prism-card-description slot="header"
        >The spectral (violet) accent next to the neutral band, and a beam split
        into hues.</prism-card-description
      >
    </prism-card>
    <prism-card type="clickable">
      <prism-card-title slot="header" level="2" href=${href('message-box')}
        >MessageBox</prism-card-title
      >
      <prism-card-description slot="header"
        >Top or bottom, error or info, tucked against a field or a
        plate.</prism-card-description
      >
    </prism-card>
    <prism-card type="clickable">
      <prism-card-title slot="header" level="2" href=${href('tag-group')}
        >Tag Group</prism-card-title
      >
      <prism-card-description slot="header"
        >A labelled, wrapping list of Tags, with one tab stop and a polite
        status message when a tag is removed.</prism-card-description
      >
    </prism-card>
    <prism-card type="clickable">
      <prism-card-title slot="header" level="2" href=${href('motion')}
        >Motion</prism-card-title
      >
      <prism-card-description slot="header"
        >Press, springs and draws that only run when polish motion is
        on.</prism-card-description
      >
    </prism-card>
  </nav>
`;
