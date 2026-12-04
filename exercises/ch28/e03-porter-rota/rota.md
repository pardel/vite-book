<script setup>
import { data as rota } from './rota.data'
</script>

# Rota

Who is on duty this weekend. The rota is kept in `rota/`, one file a day, by the volunteer coordinator.

<table>
  <thead><tr><th>Day</th><th>Guard</th><th>Booking office</th><th>Platform</th></tr></thead>
  <tbody>
    <tr v-for="day in rota" :key="day.day">
      <td>{{ day.day }}</td><td>{{ day.guard }}</td><td>{{ day.booking }}</td><td>{{ day.platform.join(', ') }}</td>
    </tr>
  </tbody>
</table>
