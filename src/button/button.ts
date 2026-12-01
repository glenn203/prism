import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ButtonBase } from '../internal/button-base.js';
import {
  contextButtonSize,
  controlBox,
  controlSize,
  textRole,
} from '../internal/control-styles.js';
import { stateLayer } from '../internal/state-layer.js';
import { intentPalette } from '../internal/tones.js';
import type { Intent, Variant } from '../internal/types.js';

/**
 * A headless button. Renders a native `<button>` in shadow DOM and joins the
 * surrounding form through ElementInternals.
 *
 * @tag prism-button
 * @slot - The label.
 * @slot start - Content before the label, such as an icon.
 * @slot end - Content after the label.
 * @csspart base - The native button (scales evenly while pressed).
 * @csspart label - Wrapper around the default slot.
 * @cssstate disabled - The button is disabled.
 * @cssstate pressed - A toggle button is pressed.
 * @cssprop [--prism-control-height-sm=2rem] - Height when size="sm" (density-aware).
 * @cssprop [--prism-control-height-md=2.25rem] - Height when size="md" (default; density-aware).
 * @cssprop [--prism-control-height-lg=2.75rem] - Height when size="lg" (density-aware).
 * @cssprop [--prism-control-padding-inline=0.75rem] - Inline padding (density-aware).
 * @cssprop [--prism-radius-5=5px] - Corner radius.
 * @cssprop [--prism-border-width=1px] - Border width, drawn inside the height.
 * @cssprop [--prism-button-cursor=pointer] - Cursor on the button.
 * @cssprop [--prism-button-cursor-disabled=default] - Cursor when the button is disabled.
 * @cssprop [--prism-button-gap=0] - Gap between the start slot, label and end slot.
 * @cssprop --prism-text-label-font-size - Label role font size (also -line-height, -font-weight, -font-family).
 * @fires click - Native click; suppressed while disabled.
 */
export class PrismButton extends ButtonBase {
  // Structural only: token-driven sizing and type, no color.
  static override styles = [
    intentPalette('intent', 'accent'),
    controlSize,
    contextButtonSize,
    css`
      :host {
        display: inline-block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: var(--prism-button-gap, 0);
        inline-size: 100%;
        cursor: var(--prism-button-cursor, pointer);
        ${controlBox}
        ${textRole('label')}
      }
      [part='base']:disabled {
        cursor: var(--prism-button-cursor-disabled, default);
      }
      [part='base']:focus-visible {
        outline: revert;
      }
    `,
    stateLayer("[part='base']"),
  ];

  /**
   * Visual weight. Headless: only the opt-in theme paints variants.
   * - `solid` filled (default, with `intent="accent"`)
   * - `soft` tinted fill
   * - `ghost` transparent, no border
   * - `outline` transparent with a border
   */
  @property({ reflect: true }) variant: Variant = 'solid';

  /**
   * Colour meaning. Default `accent`. Use `danger` with `variant="soft"`
   * for the former `destructive` look.
   */
  @property({ reflect: true }) intent: Intent = 'accent';

  override render() {
    return html`<button
      part="base"
      type="button"
      ?disabled=${this.isDisabled}
      aria-pressed=${ifDefined(this.pressed === undefined ? undefined : String(this.pressed))}
    >
      <slot name="start"></slot><span part="label"><slot></slot></span
      ><slot name="end"></slot>
    </button>`;
  }
}
