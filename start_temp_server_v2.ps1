Write-Host "Starting the backend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; uvicorn main:app --port 8000" -WindowStyle Normal

Write-Host "Waiting for backend to start..."
Start-Sleep -Seconds 3

Write-Host "Starting the backend tunnel..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npx localtunnel --port 8000 --subdomain lanabackend-api-v2" -WindowStyle Normal

Write-Host "Starting the frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev" -WindowStyle Normal

Write-Host "Waiting for frontend to start..."
Start-Sleep -Seconds 5

Write-Host "Starting the frontend tunnel..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npx localtunnel --port 5173 --subdomain lanaproject-app-v2" -WindowStyle Normal

Write-Host "All servers and tunnels have been started in new windows!"
Write-Host "Your website is temporarily available at: https://lanaproject-app-v2.loca.lt"
Write-Host "Keep these windows open to keep the website online."
