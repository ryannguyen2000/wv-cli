import { select } from "@inquirer/prompts";
import prompts from "prompts";
import pc from "picocolors";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

export async function handleCreate(appName?: string): Promise<void> {
  console.log(pc.cyan(`\n🚀 Mini App CLI — Create\n`));

  // prompts: hỏi tên app nếu chưa truyền vào
  let finalAppName: string;
  if (appName) {
    finalAppName = appName;
  } else {
    const res = await prompts({
      type: "text",
      name: "appName",
      message: "Tên app của bạn là gì?",
      validate: (v: string) => v.length > 0 || "Tên app không được để trống",
    });

    if (!res.appName) {
      console.log(pc.red("\n❌ Đã huỷ tạo app.\n"));
      process.exit(0);
    }

    finalAppName = res.appName;
  }

  // inquirer: chọn template
  const template = await select({
    message: "Chọn template:",
    choices: [
      { name: "🗓  Booking  — đặt lịch dịch vụ", value: "booking" },
      { name: "💳  Payment — xử lý thanh toán", value: "payment" },
      { name: "👤  Profile — quản lý người dùng", value: "profile" },
    ],
  });

  // prompts: TypeScript?
  const { useTypescript } = await prompts({
    type: "confirm",
    name: "useTypescript",
    message: "Dùng TypeScript?",
    initial: true,
  });

  // prompts: port
  const { port } = await prompts({
    type: "number",
    name: "port",
    message: "Port dev server:",
    initial: 5173,
  });

  const appDir = path.join(process.cwd(), finalAppName);

  if (fs.existsSync(appDir)) {
    console.log(pc.red(`\n❌ Thư mục "${finalAppName}" đã tồn tại!`));
    process.exit(1);
  }

  // Tạo cấu trúc thư mục
  console.log(pc.white(`\n📁 Tạo cấu trúc thư mục...`));
  fs.mkdirSync(appDir, { recursive: true });
  fs.mkdirSync(path.join(appDir, "src"), { recursive: true });
  fs.mkdirSync(path.join(appDir, "src", "pages"), { recursive: true });

  // package.json
  const packageJson = {
    name: finalAppName,
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: {
      dev: `vite --port ${port}`,
      build: "vite build",
      preview: "vite preview",
    },
    dependencies: {
      react: "^19.0.0",
      "react-dom": "^19.0.0",
      "framer-motion": "^12.40.0",
      valtio: "^2.3.2",
      zustand: "^5.0.13",
    },
    devDependencies: {
      "@vitejs/plugin-react": "latest",
      "@tailwindcss/vite": "^4.3.0",
      vite: "^6.0.0",
      ...(useTypescript
        ? {
            typescript: "latest",
            "@types/react": "latest",
            "@types/react-dom": "latest",
          }
        : {}),
    },
  };

  fs.writeFileSync(
    path.join(appDir, "package.json"),
    JSON.stringify(packageJson, null, 2),
  );

  // vite.config
  const viteConfig = useTypescript
    ? `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`
    : `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`;

  const viteConfigFile = useTypescript ? "vite.config.ts" : "vite.config.js";
  fs.writeFileSync(path.join(appDir, viteConfigFile), viteConfig);

  // tsconfig.json
  if (useTypescript) {
    const tsconfig = {
      compilerOptions: {
        target: "ESNext",
        module: "ESNext",
        moduleResolution: "bundler",
        strict: true,
        skipLibCheck: true,
        jsx: "react-jsx",
      },
      include: ["src"],
    };
    fs.writeFileSync(
      path.join(appDir, "tsconfig.json"),
      JSON.stringify(tsconfig, null, 2),
    );
  }

  // index.html
  fs.writeFileSync(
    path.join(appDir, "index.html"),
    `<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${finalAppName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.${useTypescript ? "tsx" : "jsx"}"></script>
  </body>
</html>`,
  );

  // main.tsx / main.jsx
  fs.writeFileSync(
    path.join(appDir, "src", `main.${useTypescript ? "tsx" : "jsx"}`),
    `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`,
  );

  // App.tsx / App.jsx
  fs.writeFileSync(
    path.join(appDir, "src", `App.${useTypescript ? "tsx" : "jsx"}`),
    getTemplate(template, finalAppName),
  );

  // pnpm install
  console.log(pc.white(`\n📦 Đang cài dependencies...\n`));
  execSync("pnpm install", { cwd: appDir, stdio: "inherit" });

  console.log(pc.green(`\n✅ Tạo ${finalAppName} thành công!`));
  console.log(pc.white(`   Template  : ${pc.yellow(template)}`));
  console.log(
    pc.white(`   TypeScript: ${pc.yellow(useTypescript ? "Có" : "Không")}`),
  );
  console.log(pc.white(`   Port      : ${pc.yellow(port)}`));
  console.log(pc.cyan(`\n👉 Tiếp theo:`));
  console.log(pc.white(`   cd ${finalAppName}`));
  console.log(pc.white(`   mini-app dev\n`));
}

function getTemplate(template: string, appName: string): string {
  const templates: Record<string, string> = {
    booking: `export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>🗓 ${appName} — Booking</h1>
      <p>Chọn dịch vụ, ngày giờ và xác nhận booking.</p>
    </div>
  )
}`,
    payment: `export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>💳 ${appName} — Payment</h1>
      <p>Xử lý thanh toán an toàn qua bridge API.</p>
    </div>
  )
}`,
    profile: `export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>👤 ${appName} — Profile</h1>
      <p>Quản lý thông tin người dùng.</p>
    </div>
  )
}`,
  };
  return templates[template];
}
