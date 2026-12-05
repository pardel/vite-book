const trains = [
  ['07:15', 'Finsbury Park', 'Alexandra Palace'],
  ['08:40', 'Alexandra Palace', 'Finsbury Park'],
  ['12:05', 'Finsbury Park', 'Crouch End'],
  ['17:30', 'Crouch End', 'Finsbury Park'],
]

document.querySelector('#timetable')!.innerHTML =
  '<tr><th>Departs</th><th>From</th><th>To</th></tr>' +
  trains.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')

console.info('Weekday timetable ready')
