import pc from "picocolors";
import http from "http";
import sirv from "sirv";
import chokidar from "chokidar";
import { WebSocketServer } from "ws";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";

export async function handleDev(options: { host?: boolean }): Promise<void> {
  const cwd = process.cwd();
  const srcPath = path.join(cwd, "src");
  const packageJsonPath = path.join(cwd, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    console.log(pc.red("\n❌ Không tìm thấy package.json!"));
    console.log(pc.white("   Hãy chạy lệnh này trong thư mục app.\n"));
    process.exit(1);
  }

  const appName = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8")).name;
  const port = 5173;
  const wsPort = 5174;
  const previewPort = 4173;
  const host = options.host ? "0.0.0.0" : "localhost";

  console.log(
    pc.cyan(`\n🚀 Khởi động dev server cho: ${pc.yellow(appName)}\n`),
  );

  const vite = await createViteServer({
    root: cwd,
    server: {
      port,
      host, // 0.0.0.0 khi --host, localhost khi không
      open: false,
    },
  });
  await vite.listen();

  console.log(pc.green("✅ Vite dev server đang chạy!"));
  console.log(pc.white(`   Local  : ${pc.cyan(`http://localhost:${port}`)}`));

  if (options.host) {
    // Lấy IP máy để hiện lên
    const { networkInterfaces } = await import("os");
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name] ?? []) {
        if (net.family === "IPv4" && !net.internal) {
          console.log(
            pc.white(`   Network: ${pc.cyan(`http://${net.address}:${port}`)}`),
          );
        }
      }
    }
  }

  const distPath = path.join(cwd, "dist");
  if (fs.existsSync(distPath)) {
    const assets = sirv(distPath, { single: true, dev: true });
    const previewServer = http.createServer(assets);
    previewServer.listen(previewPort, () => {
      console.log(
        pc.white(`   Preview: ${pc.cyan(`http://localhost:${previewPort}`)}`),
      );
    });
  }

  const wss = new WebSocketServer({ port: wsPort });
  console.log(pc.white(`   WS     : ${pc.cyan(`ws://localhost:${wsPort}`)}`));

  wss.on("connection", (socket) => {
    console.log(pc.white(`   ${pc.green("+")} Browser đã kết nối live reload`));
    socket.on("close", () => {
      console.log(pc.white(`   ${pc.yellow("-")} Browser ngắt kết nối`));
    });
  });

  function broadcastReload(): void {
    wss.clients.forEach((client) => {
      if (client.readyState === 1) client.send("reload");
    });
  }

  const watcher = chokidar.watch(srcPath, {
    ignored: /(^|[\/\\])\../,
    persistent: true,
    ignoreInitial: true,
  });

  watcher.on("change", (filePath: string) => {
    const relative = path.relative(cwd, filePath);
    console.log(
      pc.white(`   ${pc.yellow("~")} Thay đổi: ${pc.cyan(relative)}`),
    );
    broadcastReload();
  });

  watcher.on("add", (filePath: string) => {
    const relative = path.relative(cwd, filePath);
    console.log(
      pc.white(`   ${pc.green("+")} Thêm file: ${pc.cyan(relative)}`),
    );
    broadcastReload();
  });

  watcher.on("unlink", (filePath: string) => {
    const relative = path.relative(cwd, filePath);
    console.log(pc.white(`   ${pc.red("-")} Xoá file: ${pc.cyan(relative)}`));
    broadcastReload();
  });

  console.log(pc.yellow("\n   Nhấn Ctrl+C để dừng\n"));

  process.on("SIGINT", async () => {
    console.log(pc.yellow("\n\n👋 Đang tắt dev server..."));
    await watcher.close();
    await vite.close();
    wss.close();
    process.exit(0);
  });
}
