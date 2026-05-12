Write-Host "Cleaning up old processes..."
Get-NetTCPConnection -LocalPort 8000, 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }

Write-Host "Starting the backend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; uvicorn main:app --port 8000" -WindowStyle Normal

Start-Sleep -Seconds 3
Write-Host "Starting the backend tunnel..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npx localtunnel --port 8000 --subdomain lanabackend-api-v3" -WindowStyle Normal

Write-Host "Starting the frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 5
Write-Host "Starting the frontend tunnel..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npx localtunnel --port 5173 --subdomain lanaproject-app-v3" -WindowStyle Normal

Write-Host "Done!"
