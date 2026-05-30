import pc from "picocolors";
import http from "http";
import sirv from "sirv";
import path from "path";
import fs from "fs";

export async function handlePreview(): Promise<void> {
  const cwd = process.cwd();
  const distPath = path.join(cwd, "dist");

  if (!fs.existsSync(distPath)) {
    console.log(pc.red("\n❌ Không tìm thấy thư mục dist/!"));
    console.log(pc.white('   Hãy chạy lệnh "mini-app build" trước.\n'));
    process.exit(1);
  }

  const assets = sirv(distPath, {
    single: true,
    dev: true,
  });

  const server = http.createServer(assets);
  const port = 4173;

  server.listen(port, () => {
    console.log(pc.cyan(`\n🔍 Preview build tĩnh bằng Sirv\n`));
    console.log(pc.green(`✅ Local: ${pc.cyan(`http://localhost:${port}`)}`));
    console.log(pc.yellow("\n   Nhấn Ctrl+C để dừng\n"));
  });

  process.on("SIGINT", () => {
    console.log(pc.yellow("\n\n👋 Đang tắt preview server..."));
    server.close();
    process.exit(0);
  });
}
