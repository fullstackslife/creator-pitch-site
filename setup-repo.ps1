$ErrorActionPreference = 'Continue'
Set-Location C:\ai\creator-pitch-site
git init -b main 2>&1 | Out-String | Write-Output
git config user.name "fullstackslife"
git config user.email "brian@fullstacks.live"
git add -A
git commit -m "Initial scaffold: creator pitch site for Fullstacks outreach program" 2>&1 | Out-String | Write-Output
git log --oneline -1
& C:\agents\ghx.ps1 repo create fullstackslife/creator-pitch-site --public --source . --remote origin --push --description "Creator-facing pitch site for the Fullstacks Facebook creator and website outreach program"
Write-Output "GHX_EXIT=$LASTEXITCODE"
git log --oneline -1
