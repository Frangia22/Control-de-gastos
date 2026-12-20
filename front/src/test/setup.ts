import '@testing-library/jest-dom/vitest'
import * as matchers from 'vitest-axe/matchers'
import { expect } from 'vitest'

declare module 'vitest' {
  interface Assertion<T> extends matchers.AxeMatchers {}
}

expect.extend(matchers)

// jsdom does not implement the modal methods of <dialog>; mirror the native open state.
const dialogProto = HTMLDialogElement.prototype as unknown as Record<string, unknown>
if (typeof dialogProto.showModal !== 'function') {
  dialogProto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
}
if (typeof dialogProto.close !== 'function') {
  dialogProto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
