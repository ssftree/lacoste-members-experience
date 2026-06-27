import '@testing-library/jest-dom'

// Node 26+ has its own (non-functional) localStorage global that shadows jsdom's.
// Re-bind the jsdom window storage instances so tests can use localStorage/sessionStorage.
const _jsdom = (globalThis as unknown as { jsdom?: { window: Window } }).jsdom
if (_jsdom?.window?.localStorage != null) {
  Object.defineProperty(globalThis, 'localStorage', {
    get: () => _jsdom.window.localStorage,
    configurable: true,
  })
  Object.defineProperty(globalThis, 'sessionStorage', {
    get: () => _jsdom.window.sessionStorage,
    configurable: true,
  })
}
