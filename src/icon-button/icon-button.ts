import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ButtonBase } from '../internal/button-base.js';
import { contextControlSize, controlSize } from '../internal/control-styles.js';
import { devError } from '../internal/dev.js';
import { pressDepth } from '../internal/press-scale.js';
import { stateLayer } from '../internal/state-layer.js';

/**
 * A square, icon-only button. NAME PROVISIONAL.
 *
 * Always ghost in the theme: transparent fill, text-colour overlay on hover and
 * press. Joins the surrounding form through ElementInternals: it respects a
 * disabled fieldset and can submit or reset when `type` is set. `type`
 * defaults to `button` so it does not submit unless you ask. Size is sm, md
 * or lg and follows density (sm is 24px at compact). `label` is required
 * because there is no visible text; it becomes the accessible name.
 * When the button lives in a card, put the card's title in the label ("More
 * options for Onboarding guide").
 *
 * @tag prism-icon-button
 * @slot - The icon (decorative; hidden from assistive tech by the component).
 * @csspart base - The native button.
 * @cssstate disabled - The button is disabled.
 * @cssstate pressed - A toggle button is pressed.
 * @fires click - Native click; suppressed while disabled.
 */
export class PrismIconButton extends ButtonBase {
  static override styles = [
    controlSize,
    contextControlSize,
    css`
      :host {
        display: inline-block;
        inline-size: var(--_prism-control-height);
        block-size: var(--_prism-control-height);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        border: var(--prism-border-width, 1px) solid transparent;
        border-radius: var(--prism-radius-5, 5px);
        cursor: var(--prism-button-cursor, pointer);
      }
      [part='base']:disabled {
        cursor: var(--prism-button-cursor-disabled, default);
      }
      [part='base']:focus-visible {
        outline: revert;
      }
      ::slotted(*) {
        pointer-events: none;
      }
    `,
    stateLayer("[part='base']"),
  ];

  /** Required accessible name. Say what it does and for which item. */
  @property() label = '';
  /**
   * What the button does in a form. Defaults to `button` so an icon button
   * does not submit unless you ask.
   */
  @property({ reflect: true }) override type: 'button' | 'submit' | 'reset' =
    'button';
  /** Menu buttons: the kind of popup this opens (sets aria-haspopup). */
  @property() haspopup?: 'menu' | 'dialog' | 'listbox';
  /** Menu buttons: whether the popup is open (sets aria-expanded). */
  @property({ type: Boolean }) expanded?: boolean;

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (!this.label && !this.hasAttribute('aria-label'))
      devError(
        this,
        '`label` is required: an icon-only button needs an accessible name.',
      );
  }

  protected override pressScaleDepth(): number {
    return pressDepth('sm', 0);
  }

  override render() {
    return html`<button
      part="base"
      type="button"
      aria-label=${ifDefined(this.label || undefined)}
      aria-haspopup=${ifDefined(this.haspopup)}
      aria-expanded=${ifDefined(
        this.expanded === undefined ? undefined : String(this.expanded),
      )}
      aria-pressed=${ifDefined(
        this.pressed === undefined ? undefined : String(this.pressed),
      )}
      ?disabled=${this.isDisabled}
    >
      <slot></slot>
    </button>`;
  }
}
