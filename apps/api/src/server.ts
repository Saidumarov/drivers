import { createApp } from './app.js';
import { loadDrivers } from './drivers/load.js';

const PORT = Number(process.env.PORT ?? 3001);
const DELAY_MS = Number(process.env.DELAY_MS ?? 800);

const drivers = loadDrivers();
const app = createApp(drivers, DELAY_MS);

app.listen(PORT, () => {
  console.log(`API: http://localhost:${PORT}`);
});
