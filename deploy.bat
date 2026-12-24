@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22.12 or later. & exit /b 1)
where npm >nul 2>&1 || (echo npm was not found. & exit /b 1)
node -e "const [m,n]=process.versions.node.split('.').map(Number); process.exit(m===22 ? +(n<12) : +(m<22));" || (echo Node.js 22.12 or later is required. & exit /b 1)
where firebase >nul 2>&1 || (echo Install Firebase CLI with npm install -g firebase-tools. & exit /b 1)
if not exist .firebaserc (echo Copy .firebaserc.example to .firebaserc and set the Firebase project ID. & exit /b 1)
node -e "const p=JSON.parse(require('fs').readFileSync('.firebaserc','utf8')).projects?.default; if(!p || p==='your-firebase-project-id') process.exit(1);" || (echo Set the default Firebase project in .firebaserc. & exit /b 1)
call firebase login:list --non-interactive || (echo Run firebase login and try again. & exit /b 1)
call firebase hosting:sites:list --project default --non-interactive || (echo Verify Firebase login, Hosting access, and the project ID. & exit /b 1)
call npm ci || exit /b 1
call npm run build || exit /b 1
call firebase deploy --only hosting --project default --non-interactive || exit /b 1

