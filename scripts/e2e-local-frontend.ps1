# Chorus CH-05 - local frontend verification harness (Anvil + indexer + Vite).
# Windows PowerShell. Local Anvil only (chain 31337). Known Anvil default test keys only.
# No Sepolia transactions, no real keys, no persistent env files.
#
#   Start: powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1
#   Stop:  powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1 -Stop
param([switch]$Stop)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$runtimePath = Join-Path $repo 'deployments/local-frontend-runtime.json'

if ($Stop) {
  if (!(Test-Path $runtimePath)) { Write-Host 'No CH-05 runtime file to stop.'; exit 0 }
  $rt = Get-Content $runtimePath -Raw | ConvertFrom-Json
  foreach ($pidValue in @($rt.anvilPid, $rt.backendPid, $rt.frontendPid)) {
    if ($pidValue -and $pidValue -gt 0) {
      Stop-Process -Id $pidValue -Force -ErrorAction SilentlyContinue
    }
  }
  Remove-Item -Force $runtimePath
  Write-Host 'CH-05 local frontend harness stopped.'
  exit 0
}

$cast  = "$env:USERPROFILE\.foundry\bin\cast.exe"
$forge = "$env:USERPROFILE\.foundry\bin\forge.exe"
$anvil = "$env:USERPROFILE\.foundry\bin\anvil.exe"
foreach ($tool in @($cast, $forge, $anvil)) {
  if (!(Test-Path $tool)) { throw "Foundry tool not found: $tool" }
}

$chainExpected = '31337'
$anvilPort = Get-Random -Minimum 20000 -Maximum 30000
$apiPort   = Get-Random -Minimum 30000 -Maximum 40000
$fePort    = Get-Random -Minimum 40000 -Maximum 50000
$rpc       = "http://127.0.0.1:$anvilPort"
$base      = "http://127.0.0.1:$apiPort"
$feUrl     = "http://127.0.0.1:$fePort"
$adminKey  = 'local-admin-key'
$dbPath    = Join-Path $env:TEMP ('chorus-ch05-' + [guid]::NewGuid().ToString() + '.db')
$anvilProc = $null
$backendProc = $null
$frontendProc = $null

function Invoke-Cast { param([string[]]$CastArgs)
  $out = & $cast @CastArgs 2>&1
  if ($LASTEXITCODE -ne 0) { throw "cast failed: $($CastArgs -join ' ')`n$($out | Out-String)" }
  return ($out | Out-String).Trim()
}
function Assert-LocalRpc {
  $cid = (Invoke-Cast @('chain-id','--rpc-url',$rpc)).Trim()
  if ($cid -ne $chainExpected) { throw "Refusing to run: chain-id '$cid' != local $chainExpected" }
}
function Send-Tx { param($fromKey,$to,$sig,[string[]]$sigArgs,[string]$value)
  $args = @('send','--rpc-url',$rpc,'--private-key',$fromKey,$to,$sig) + $sigArgs
  if ($value) { $args += @('--value',$value) }
  $out = & $cast @args 2>&1
  if ($LASTEXITCODE -ne 0) { throw "cast send failed ($sig):`n$($out | Out-String)" }
  $txt = ($out | Out-String)
  $txh = ([regex]::Match($txt,'transactionHash\s+(0x[a-fA-F0-9]{64})')).Groups[1].Value
  if (-not $txh) { $txh = ([regex]::Match($txt,'(0x[a-fA-F0-9]{64})')).Groups[1].Value }
  return $txh
}
function Get-Json { param([string]$Url,[int]$TimeoutSec=5)
  return Invoke-RestMethod -Uri $Url -Method Get -TimeoutSec $TimeoutSec
}
function Post-Json { param([string]$Url,[string]$Body,[hashtable]$Headers=@{})
  $allHeaders = @{ 'x-admin-key' = $adminKey }
  foreach ($key in $Headers.Keys) { $allHeaders[$key] = $Headers[$key] }
  return Invoke-RestMethod -Uri $Url -Method Post -TimeoutSec 15 -ContentType 'application/json' -Body $Body -Headers $allHeaders
}
function Wait-Healthy {
  for ($i=0; $i -lt 60; $i++) {
    try { if ((Get-Json "$base/health" 2).status -eq 'ok') { return } } catch { Start-Sleep -Milliseconds 500 }
  }
  throw "Backend did not become healthy at $base"
}
function Wait-OpenRound { param([string]$Contract)
  for ($i=0; $i -lt 60; $i++) {
    try {
      $r = Get-Json "$base/api/v1/rounds/$Contract/results" 5
      if ($r.data.round.phase -eq 'open' -and @($r.data.projects).Count -eq 2 -and $r.data.round.finalized -eq $false) { return }
    } catch { Start-Sleep -Milliseconds 500 }
  }
  throw "Round did not reach open/indexed state at $base"
}
function Wait-Frontend {
  for ($i=0; $i -lt 60; $i++) {
    try {
      $r = Invoke-WebRequest -Uri $feUrl -UseBasicParsing -TimeoutSec 3
      if ($r.StatusCode -eq 200) { return }
    } catch { Start-Sleep -Milliseconds 500 }
  }
  throw "Frontend did not serve at $feUrl"
}

try {
  Write-Host "Starting fresh local Anvil at $rpc ..."
  $anvilProc = Start-Process -FilePath $anvil -ArgumentList @('--host','127.0.0.1','--port',[string]$anvilPort,'--chain-id',$chainExpected) -PassThru -WindowStyle Hidden
  Start-Sleep -Seconds 2
  Assert-LocalRpc

  # Known Anvil default test accounts (local only; NOT real private keys).
  $operator    = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
  $opKey       = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
  $alice       = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'
  $bob         = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
  $carol       = '0x90F79bf6EB2c4f870365E785982E1f101E93b906'
  $projectA    = '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65'
  $projectB    = '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc'
  $eligible    = @($alice,$bob,$carol)

  $root = (node scripts/local-merkle.mjs root @eligible).Trim()

  $latest = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
  $start  = $latest
  $end    = $latest + 7200
  $createOut = & $forge create --rpc-url $rpc --private-key $opKey --broadcast `
    contracts/src/QuadraticFundingRound.sol:QuadraticFundingRound `
    --constructor-args $operator $root $start $end 2>&1
  if ($LASTEXITCODE -ne 0) { throw "forge create failed:`n$($createOut | Out-String)" }
  $createText = ($createOut | Out-String)
  $contract = ([regex]::Match($createText,'Deployed to:\s*(0x[a-fA-F0-9]{40})')).Groups[1].Value
  $deployTx = ([regex]::Match($createText,'Transaction hash:\s*(0x[a-fA-F0-9]{64})')).Groups[1].Value
  $deployBlock = [int64]((Invoke-Cast @('receipt',$deployTx,'blockNumber','--rpc-url',$rpc)).Trim())
  if (-not $contract) { throw "Could not parse deployed address`n$createText" }

  $null = Send-Tx $opKey $contract 'registerProject(address,string,string)' @($projectA,'Frontend Project A','ipfs://frontend-a') ''
  $null = Send-Tx $opKey $contract 'registerProject(address,string,string)' @($projectB,'Frontend Project B','ipfs://frontend-b') ''
  $null = Send-Tx $opKey $contract 'fundPool()' @() '100ether'

  $env:NODE_ENV='test'
  $env:HOST='127.0.0.1'
  $env:PORT=[string]$apiPort
  $env:LOG_LEVEL='warn'
  $env:DATABASE_PATH=$dbPath
  $env:CHAIN_ID=$chainExpected
  $env:RPC_URL=$rpc
  $env:ROUND_ADDRESS=$contract
  $env:ROUND_START_BLOCK=[string]$deployBlock
  $env:ROUND_NAME='Local Frontend E2E Round'
  $env:INDEXER_ENABLED='true'
  $env:INDEXER_POLL_MS='1000'
  $env:INDEXER_CONFIRMATIONS='0'
  $env:INDEXER_BATCH_BLOCKS='5000'
  $env:ADMIN_API_KEY=$adminKey
  $env:CORS_ORIGINS='*'

  $backendProc = Start-Process -FilePath 'node' -ArgumentList @('dist/index.js') -WorkingDirectory (Join-Path $repo 'backend') -PassThru -WindowStyle Hidden
  Wait-Healthy

  $eligibilityBody = (@{ addresses = @($eligible | ForEach-Object { @{ address = $_; label = 'local test' } }); source = 'local-frontend-e2e' } | ConvertTo-Json -Depth 6)
  $null = Post-Json "$base/api/v1/admin/rounds/$contract/eligibility/import" $eligibilityBody
  Wait-OpenRound $contract

  $env:VITE_CHAIN_ID=$chainExpected
  $env:VITE_NETWORK_NAME='Local Anvil'
  $env:VITE_RPC_URL=$rpc
  $env:VITE_CONTRACT_ADDRESS=$contract
  $env:VITE_OPERATOR_ADDRESS=$operator
  $env:VITE_ROUND_START_BLOCK=[string]$deployBlock
  $env:VITE_API_URL=$base
  $env:VITE_ROUND_NAME='Local Frontend E2E Round'
  $env:VITE_LOCAL_TEST_MODE='true'
  $env:VITE_EXPLORER_URL=''

  $frontendProc = Start-Process -FilePath 'node' -ArgumentList @('node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',[string]$fePort,'--strictPort') -WorkingDirectory (Join-Path $repo 'frontend') -PassThru -WindowStyle Hidden
  Wait-Frontend

  $runtime = [ordered]@{
    status = 'RUNNING'
    chainId = 31337
    rpc = $rpc
    api = $base
    frontend = $feUrl
    contract = $contract
    deployBlock = $deployBlock
    dbPath = $dbPath
    anvilPid = $anvilProc.Id
    backendPid = $backendProc.Id
    frontendPid = $frontendProc.Id
    note = 'Well-known Anvil default test keys are used by the browser harness only; no keys are stored here.'
  }
  $runtime | ConvertTo-Json -Depth 6 | Set-Content -Path $runtimePath -Encoding UTF8
  Write-Host "CH-05 frontend harness RUNNING: $feUrl (API $base, RPC $rpc, contract $contract)"
  Write-Host "Runtime file: $runtimePath"
  Write-Host ($runtime | ConvertTo-Json -Depth 6)
} catch {
  foreach ($p in @($frontendProc, $backendProc, $anvilProc)) {
    if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
  }
  throw
}
