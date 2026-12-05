// A setup file: Vitest runs it before every test file in the project that
// lists it in setupFiles.
globalThis.fetch = async (input) => {
  throw new Error(`a unit test tried to use the real network: ${String(input)}`)
}
