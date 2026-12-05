import { defineConfig } from 'vite'

// Exercise 30.1: the first time a visitor presses "Plan a journey" after
// the dev server starts, it takes a moment, because the planner's modules
// are transformed one request at a time. Have the dev server transform
// them as it starts, before anyone asks.
//
// Only the planner. The archive's thirty modules are rarely needed, and
// transforming them would make every start slower.
export default defineConfig({})
