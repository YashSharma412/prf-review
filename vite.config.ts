import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "node:path";

function uploadPrototypePlugin() {
  return {
    name: "upload-prototype",
    configureServer(server: any) {
      server.middlewares.use("/api/upload-prototype", (req: any, res: any) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end("Method not allowed");
          return;
        }

        const chunks: Buffer[] = [];
        req.on("data", (chunk: Buffer) => chunks.push(chunk));
        req.on("end", () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString());
            const { filename, content } = body;

            if (!filename || !content) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: "filename and content required" }));
              return;
            }

            if (!/\.(jsx|tsx)$/.test(filename)) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: "Only .jsx and .tsx files allowed" }));
              return;
            }

            // Sanitize filename to prevent path traversal
            const safeName = path.basename(filename);
            const dest = path.join(process.cwd(), "prototypes", safeName);
            fs.writeFileSync(dest, content, "utf-8");

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ ok: true, file: safeName }));
          } catch (e: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), uploadPrototypePlugin()],
  server: {
    port: 5174,
  },
});
