import app from './app.js';
import prisma from './database/prismaClient.js';

const PORT = process.env.PORT ?? 3000;

async function bootstrap(): Promise<void> {
    try {
        await prisma.$connect();
        console.info("[Server] Connected to the database successfully.");
        
        app.listen(PORT, () => {
            console.info(`[Server] Server is running on port ${PORT}.`);
        });
    } catch (error) {
        console.error("[Server] Failed to connect to the database:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
}   

bootstrap();