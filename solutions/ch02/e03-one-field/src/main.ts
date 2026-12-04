// 2.3 One field: reference solution.
//
// Vite turns each top-level field of a JSON file into a named export.
// Importing fields by name lets the bundler leave the rest out.
import { name, reopens } from './line.json'

document.querySelector('#name')!.textContent = name
document.querySelector('#reopens')!.textContent = `Reopening ${reopens}`
