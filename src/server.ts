// Boots the API by connecting to the database and starting the Express server.
import app from './app';
import { prisma } from './shared/database';

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await prisma.$connect();
    console.log('Database connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Server failed to start', err);
    process.exit(1);
  }
})();
