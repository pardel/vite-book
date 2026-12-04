const trains = [
  ['07:15', 'Larkspur Quay', 'Brackenbridge Junction'],
  ['08:40', 'Brackenbridge Junction', 'Larkspur Quay'],
  ['12:05', 'Larkspur Quay', 'Gullwing Cove'],
  ['17:30', 'Gullwing Cove', 'Larkspur Quay'],
]

document.querySelector('#timetable')!.innerHTML =
  '<tr><th>Departs</th><th>From</th><th>To</th></tr>' +
  trains.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')

console.info('Weekday timetable ready')
