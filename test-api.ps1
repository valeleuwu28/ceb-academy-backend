# test-api.ps1
$baseUrl = "http://localhost:4000/api"

Write-Host "`n=== HEALTH ===" -ForegroundColor Cyan
Invoke-RestMethod -Uri "$baseUrl/health" -Method Get | ConvertTo-Json

Write-Host "`n=== REGISTER ===" -ForegroundColor Cyan
$registerBody = @{
  username = "valentina2"
  email    = "valentina2@ceb.bo"
  password = "ceb2026segura"
  fullName = "Valentina Bravo"
} | ConvertTo-Json

try {
  $reg = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -ContentType "application/json" -Body $registerBody
  Write-Host "OK - Usuario creado: $($reg.user.username)" -ForegroundColor Green
  $token = $reg.token
} catch {
  Write-Host "ERROR registro: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) {
    Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
  }
}

Write-Host "`n=== LOGIN ===" -ForegroundColor Cyan
$loginBody = @{
  identifier = "valentina2@ceb.bo"
  password   = "ceb2026segura"
} | ConvertTo-Json

try {
  $login = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
  Write-Host "OK - Login exitoso" -ForegroundColor Green
  $token = $login.token
} catch {
  Write-Host "ERROR login: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) {
    Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
  }
}

Write-Host "`n=== ME ===" -ForegroundColor Cyan
try {
  $me = Invoke-RestMethod -Uri "$baseUrl/auth/me" -Method Get -Headers @{ Authorization = "Bearer $token" }
  Write-Host "OK - Usuario: $($me.user.email) / rol: $($me.user.role)" -ForegroundColor Green
} catch {
  Write-Host "ERROR me: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) {
    Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
  }
}