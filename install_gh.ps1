Write-Host "Installing GitHub CLI... Please wait, and click 'Yes' if a window asks for permission."
winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements

Write-Host "Installation complete! Preparing to login..."
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

Write-Host "Starting GitHub Login process..."
gh auth login

Write-Host "--------------------------------------------------------"
Write-Host "Authentication complete! Please return to the AI assistant and type 'تم'."
Write-Host "--------------------------------------------------------"
Start-Sleep -Seconds 30
