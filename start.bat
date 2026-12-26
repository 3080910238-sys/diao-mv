@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 正在安装依赖，请稍候...
  call npm install --no-audit --no-fund
)
echo 正在启动《雕》动画 MV...
echo 浏览器将自动打开 http://127.0.0.1:5173
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:5173"
call npm run dev
