import { LitElement } from 'lit';
import { property, query } from 'lit/decorators.js';
import { FormAssociated } from './form-associated.js';
import { usedSize } from './control-size.js';
import { pressDepth, pressScale } from './press-scale.js';

/**
 * Shared base for Button and Icon button: form association, the
 * capture-phase click guard, toggle, and press.
 *
 * @internal
 */
export abstract class ButtonBase extends FormAssociated(LitElement) {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** Control height: sm, md or lg. Unset follows the surrounding context, otherwise medium. */
  @property({ reflect: true }) size?: 'sm' | 'md' | 'lg';

  /** What the button does in a form. */
  @property() type: 'button' | 'submit' | 'reset' = 'submit';

  /** Value submitted with the form when this button submits it. */
  @property() value = '';

  /** Makes this a toggle button when set. `undefined` means not a toggle. */
  @property({ type: Boolean, reflect: true }) pressed?: boolean;

  @query('button') private readonly button!: HTMLButtonElement | null;

  /** Toggle, then submit or reset the owning form when `type` asks for it. */
  #onClick = (): void => {
    if (this.isDisabled) return;
    if (this.pressed !== undefined) this.pressed = !this.pressed;
    const form = this.form;
    if (!form) return;
    if (this.type === 'submit') {
      if (this.name) {
        // Submit our name/value via a temporary native submitter.
        const proxy = document.createElement('button');
        proxy.type = 'submit';
        proxy.name = this.name;
        proxy.value = this.value;
        proxy.hidden = true;
        // eslint-disable-next-line prism/no-light-dom-insert -- A-6: a temporary native submitter must live in the form's light DOM.
        form.append(proxy);
        form.requestSubmit(proxy);
        proxy.remove();
      } else {
        form.requestSubmit();
      }
    } else if (this.type === 'reset') {
      form.reset();
    }
  };

  constructor() {
    super();
    pressScale(this, {
      target: () => this.button,
      depth: () => this.pressScaleDepth(),
      enabled: () => !this.isDisabled,
      mark: true,
    });
    // Block clicks on the host while disabled (covers slotted content).
    this.addEventListener(
      'click',
      (event) => {
        if (this.isDisabled) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true },
    );
    this.addEventListener('click', this.#onClick);
  }

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.setState('pressed', this.pressed === true);
  }

  override focus(options?: FocusOptions): void {
    this.button?.focus(options);
  }

  /** Press depth as a fraction of the control's size. */
  protected pressScaleDepth(): number {
    return pressDepth(usedSize(this), this.offsetWidth);
  }
}
