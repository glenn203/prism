import { html } from 'lit';

const remove = (e: Event) => (e.target as HTMLElement).remove();

export const tagGroupPage = () => html`
  <div class="tg-page">
    <div class="page-head">
      <h1>Tag Group</h1>
      <p>
        A labelled list of Tags. The group wraps, keeps one tab stop, and
        announces when a tag is removed. The app removes the tag; the group
        moves focus. Use the appearance control in the header to switch light
        and dark.
      </p>
    </div>

    <section class="section">
      <h2>Read-only</h2>
      <prism-tag-group label="Lens coatings">
        <prism-tag>Anti-glare</prism-tag>
        <prism-tag>Blue-light</prism-tag>
        <prism-tag intent="info">Polarized</prism-tag>
      </prism-tag-group>
    </section>

    <section class="section">
      <h2>Removable</h2>
      <p class="tg-note">
        Press a remove button, or focus one and press Delete. The group moves
        focus and announces the change.
      </p>
      <prism-tag-group label="Topics" @prism-tag-remove-request=${remove}>
        <prism-tag dismissible>Aperture</prism-tag>
        <prism-tag dismissible>Prism</prism-tag>
        <prism-tag dismissible>Refraction-7</prism-tag>
        <span slot="empty">No topics yet</span>
      </prism-tag-group>
    </section>

    <section class="section">
      <h2>Selectable</h2>
      <p class="tg-note">
        Each tag toggles itself. The group does not own a selection model.
      </p>
      <prism-tag-group label="Spectrum band" hide-label>
        <prism-tag selectable intent="accent" selected>Visible</prism-tag>
        <prism-tag selectable>Infrared</prism-tag>
        <prism-tag selectable>Ultraviolet</prism-tag>
      </prism-tag-group>
    </section>

    <section class="section">
      <h2>Wrapping and truncation</h2>
      <p class="tg-note">
        The list wraps. A single long tag shrinks to a cap and truncates in the
        middle, so the start and the end stay readable. The full label is always
        the accessible name.
      </p>
      <div class="tg-narrow">
        <prism-tag-group label="Bands">
          <prism-tag>Visible</prism-tag>
          <prism-tag>Infrared</prism-tag>
          <prism-tag>Ultraviolet</prism-tag>
          <prism-tag>Polarized</prism-tag>
          <prism-tag>Diffusion</prism-tag>
          <prism-tag>Refraction</prism-tag>
        </prism-tag-group>
      </div>
      <div class="tg-truncate">
        <prism-tag-group label="Report" @prism-tag-remove-request=${remove}>
          <prism-tag>Optical spectrum report.pdf</prism-tag>
          <prism-tag dismissible>ana@optics.example</prism-tag>
        </prism-tag-group>
      </div>
    </section>

    <section class="section">
      <h2>Future: +N overflow</h2>
      <p class="tg-note">
        This pattern is not built. The group always wraps and shows every tag.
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
    </section>
  </div>
`;
