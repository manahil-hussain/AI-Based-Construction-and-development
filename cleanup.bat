@echo off
echo Clearing npm cache...
cd "c:\Users\Hp\OneDrive\Desktop\my app\my_app"
rmdir /s /q node_modules 2>nul
del package-lock.json 2>nul
echo Cache cleared. Installing dependencies...
call npm install
echo Done! Start your dev server with: npm start
pause
