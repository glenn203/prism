import type { LitElement } from 'lit';
import {
  FormAssociated,
  type FormAssociatedElement,
} from './form-associated.js';
import type { FieldValidityController } from './field-validity.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Constructor<T = object> = new (...args: any[]) => T;

/** Form-control surface on top of form association.
 * @internal
 */
export interface FormControlElement extends FormAssociatedElement {
  readonly validity: ValidityState;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  readonly labels: NodeList;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message: string): void;
  formResetCallback(): void;
  formStateRestoreCallback(state: string | File | FormData | null): void;
}

/**
 * Named instance type of `FormControl`. A declare class is required so
 * protected hooks are visible to subclasses (TS4094 forbids them on an
 * exported anonymous type).
 *
 * @internal
 */
export declare class FormControlHost implements FormControlElement {
  readonly internals: ElementInternals;
  disabled: boolean;
  name: string;
  readonly form: HTMLFormElement | null;
  readonly isDisabled: boolean;
  setState(state: string, on: boolean): void;
  readonly validity: ValidityState;
  readonly validationMessage: string;
  readonly willValidate: boolean;
  readonly labels: NodeList;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message: string): void;
  formResetCallback(): void;
  formStateRestoreCallback(state: string | File | FormData | null): void;
  formDisabledCallback(disabled: boolean): void;
  protected get validityController(): FieldValidityController | undefined;
  protected formValue(): string;
  protected get customValidityMessage(): string;
  protected resetFormValue(): void;
  protected restoreFormValue(_state: string | File | FormData | null): void;
  protected validate(): [ValidityStateFlags, string] | null;
  protected syncValidity(anchor?: HTMLElement): void;
}

/**
 * Private mixin layered on `FormAssociated`: validity, labels, and hooks
 * for the submitted value and form reset. Not exported from the package.
 *
 * @internal
 */
export const FormControl = <T extends Constructor<LitElement>>(Base: T) => {
  class FormControlClass
    extends FormAssociated(Base)
    implements FormControlElement
  {
    #custom = '';

    get validity(): ValidityState {
      return this.internals.validity;
    }

    get validationMessage(): string {
      return this.internals.validationMessage;
    }

    get willValidate(): boolean {
      return this.internals.willValidate;
    }

    get labels(): NodeList {
      return this.internals.labels;
    }

    checkValidity(): boolean {
      return this.internals.checkValidity();
    }

    reportValidity(): boolean {
      this.validityController?.touch();
      return this.internals.reportValidity();
    }

    /** Custom error, like the native setCustomValidity(). */
    setCustomValidity(message: string): void {
      this.#custom = message;
      this.requestUpdate();
    }

    formResetCallback(): void {
      this.resetFormValue();
      this.validityController?.reset();
    }

    formStateRestoreCallback(state: string | File | FormData | null): void {
      this.restoreFormValue(state);
    }

    /**
     * Subclasses that show `:state(invalid)` after interaction return their
     * controller here so reportValidity and form reset stay in sync.
     */
    protected get validityController(): FieldValidityController | undefined {
      return undefined;
    }

    /** Value submitted with the form (subclasses may normalise). */
    protected formValue(): string {
      return '';
    }

    /** The message passed to the last `setCustomValidity()` call. */
    protected get customValidityMessage(): string {
      return this.#custom;
    }

    /** Restore the default after a form reset. */
    protected resetFormValue(): void {}

    /** Restore a previously saved form state. */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- hook signature
    protected restoreFormValue(_state: string | File | FormData | null): void {}

    /**
     * Component-specific constraint, or `null` when this step has nothing to
     * add. Applied after a custom error and before "valid".
     */
    protected validate(): [ValidityStateFlags, string] | null {
      return null;
    }

    /**
     * Apply, in order: the custom message, then `validate()`, then valid.
     */
    protected syncValidity(anchor?: HTMLElement): void {
      const custom = this.customValidityMessage;
      if (custom) {
        this.internals.setValidity({ customError: true }, custom, anchor);
        return;
      }
      const extra = this.validate();
      if (extra) {
        this.internals.setValidity(extra[0], extra[1], anchor);
        return;
      }
      this.internals.setValidity({});
    }
  }
  // The mixin class is anonymous; a named declare class is the only way
  // to expose protected hooks on exported subclasses (TS4094).
  return FormControlClass as unknown as Constructor<FormControlHost> &
    T & { formAssociated: boolean };
};
