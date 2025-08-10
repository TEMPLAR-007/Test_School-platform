import "dotenv/config";
import { env } from "./config/env";
import { connectToDatabase } from "./config/db";
import app from "./app";

async function main() {
    await connectToDatabase();
    app.listen(env.PORT, () => {
        // eslint-disable-next-line no-console
        console.log(`Server listening on http://localhost:${env.PORT}`);
    });
}

main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Fatal startup error", err);
    process.exit(1);
});