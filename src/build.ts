import pc from "picocolors";
import { build } from "vite";
import path from "path";
import fs from "fs";

export async function handleBuild(): Promise<void> {
  const cwd = process.cwd();
  const packageJsonPath = path.join(cwd, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    console.log(pc.red("\n❌ Không tìm thấy package.json!"));
    console.log(pc.white("   Hãy chạy lệnh này trong thư mục app.\n"));
    process.exit(1);
  }

  const appName = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8")).name;

  console.log(pc.cyan(`\n📦 Đang build: ${pc.yellow(appName)}\n`));

  try {
    await build({
      root: cwd,
      build: {
        outDir: "dist",
        minify: "oxc",
      },
    });

    const distPath = path.join(cwd, "dist");
    const totalSize = getFolderSize(distPath);

    console.log(pc.green(`\n✅ Build thành công!`));
    console.log(pc.white(`   Output : ${pc.cyan("dist/")}`));
    console.log(pc.white(`   Size   : ${pc.yellow(formatSize(totalSize))}`));
    console.log(pc.white(`   Minify : ${pc.yellow("oxc")}\n`));
    console.log(pc.cyan("👉 Giao thư mục dist/ cho team native là xong!\n"));
  } catch (err) {
    console.log(pc.red(`\n❌ Build thất bại!`));
    console.log(pc.white((err as Error).message));
    process.exit(1);
  }
}

function getFolderSize(folderPath: string): number {
  let total = 0;
  const files = fs.readdirSync(folderPath, { recursive: true }) as string[];
  for (const file of files) {
    const filePath = path.join(folderPath, file);
    try {
      const stat = fs.statSync(filePath);
      if (stat.isFile()) total += stat.size;
    } catch {}
  }
  return total;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
