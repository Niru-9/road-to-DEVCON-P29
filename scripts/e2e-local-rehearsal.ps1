# Chorus CH-04 - local end-to-end rehearsal (Anvil + contract + indexer + SQLite + API)
# Windows PowerShell. Local Anvil only (chain 31337). No real keys. No Sepolia txs.
# One command: powershell -ExecutionPolicy Bypass -File scripts/e2e-local-rehearsal.ps1
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$cast  = "$env:USERPROFILE\.foundry\bin\cast.exe"
$forge = "$env:USERPROFILE\.foundry\bin\forge.exe"
$anvil = "$env:USERPROFILE\.foundry\bin\anvil.exe"
if (!(Test-Path $cast) -or !(Test-Path $forge) -or !(Test-Path $anvil)) {
  throw "Foundry tools not found at $env:USERPROFILE\.foundry\bin"
}

$chainExpected = '31337'
# Fresh, isolated ports every run -> fresh local Anvil state and no collisions.
$anvilPort = Get-Random -Minimum 20000 -Maximum 30000
$apiPort   = Get-Random -Minimum 30000 -Maximum 40000
$rpc       = "http://127.0.0.1:$anvilPort"
$base      = "http://127.0.0.1:$apiPort"
$adminKey  = 'local-admin-key' # local-only test value, not a secret
$dbPath    = Join-Path $env:TEMP ('chorus-ch04-' + [guid]::NewGuid().ToString() + '.db')
$anvilProc = $null
$backendProcs = @()
$startedAnvil = $false

function Invoke-Cast { param([string[]]$CastArgs)
  $out = & $cast @CastArgs 2>&1
  if ($LASTEXITCODE -ne 0) { throw "cast failed: $($CastArgs -join ' ')`n$out" }
  return ($out | Out-String).Trim()
}
function Assert-LocalRpc {
  $cid = (Invoke-Cast @('chain-id','--rpc-url',$rpc)).Trim()
  if ($cid -ne $chainExpected) { throw "Refusing to run: chain-id is '$cid', expected local Anvil $chainExpected. RPC=$rpc" }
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
function Post-Json { param([string]$Url)
  return Invoke-RestMethod -Uri $Url -Method Post -TimeoutSec 10 `
    -ContentType 'application/json' -Body '{}' -Headers @{ 'x-admin-key' = $adminKey }
}
function Start-Backend {
  $p = Start-Process -FilePath 'node' -ArgumentList @('dist/index.js') -WorkingDirectory (Join-Path $repo 'backend') -PassThru -WindowStyle Hidden
  $script:backendProcs += $p
  return $p
}
function Wait-Healthy {
  for ($i=0; $i -lt 40; $i++) {
    try {
      $h = Get-Json "$base/health" 2
      if ($h.status -eq 'ok') { return }
    } catch { Start-Sleep -Milliseconds 500 }
  }
  throw "Backend did not become healthy at $base"
}
function Wait-Indexed {
  param([string]$Contract)
  for ($i=0; $i -lt 60; $i++) {
    try {
      $c = Get-Json "$base/api/v1/rounds/$Contract/contributions?limit=100" 5
      $r = Get-Json "$base/api/v1/rounds/$Contract/results" 5
      if ($c.meta.total -eq 4 -and
          $r.data.integrity.ok -eq $true -and
          $r.data.round.finalized -eq $true) {
        return
      }
    } catch { Start-Sleep -Milliseconds 500 }
  }
  throw "Indexer did not reach indexed-and-finalized state for $Contract in time"
}
function Get-Snapshot { param([string]$Contract)
  $results = Get-Json "$base/api/v1/rounds/$Contract/results" 5
  $a = $results.data.projects | Where-Object { $_.onchainId -eq 0 } | Select-Object -First 1
  $b = $results.data.projects | Where-Object { $_.onchainId -eq 1 } | Select-Object -First 1
  return ([ordered]@{
    finalized = $results.data.round.finalized
    pool = $results.data.round.matchingPoolWei
    totalContributions = $results.data.round.totalContributionsWei
    totalScore = $results.data.round.totalScoreWei
    totalMatchAllocated = $results.data.round.totalMatchAllocatedWei
    unallocated = $results.data.round.unallocatedPoolWei
    integrityOk = $results.data.integrity.ok
    aContributions = $a.contributionsWei
    aUnique = $a.uniqueContributors
    aScore = $a.scoreWei
    aMatch = $a.matchWei
    aWithdrawn = $a.withdrawn
    bContributions = $b.contributionsWei
    bUnique = $b.uniqueContributors
    bScore = $b.scoreWei
    bMatch = $b.matchWei
    bWithdrawn = $b.withdrawn
  } | ConvertTo-Json -Compress)
}
function Cleanup {
  foreach ($p in $backendProcs) {
    if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
  }
  if ($startedAnvil -and $anvilProc -and -not $anvilProc.HasExited) {
    Stop-Process -Id $anvilProc.Id -Force -ErrorAction SilentlyContinue
  }
}

try {
  # 1) Fresh local Anvil (chain 31337), guarded to local RPC only.
  Write-Host "Starting fresh local Anvil at $rpc (chain $chainExpected)..."
  $anvilProc = Start-Process -FilePath $anvil -ArgumentList @('--host','127.0.0.1','--port',[string]$anvilPort,'--chain-id',$chainExpected) -PassThru -WindowStyle Hidden
  $startedAnvil = $true
  Start-Sleep -Seconds 2
  Assert-LocalRpc
  Write-Host "Anvil started (PID $($anvilProc.Id))."

  # 2) Deploy + full lifecycle (CH-03 workflow) on this fresh Anvil only.
  # Known Anvil default test accounts (local only; NOT real private keys).
  $operator = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
  $opKey    = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
  $alice    = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'
  $aliceKey = '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d'
  $bob      = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
  $bobKey   = '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a'
  $carol    = '0x90F79bf6EB2c4f870365E785982E1f101E93b906'
  $carolKey = '0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6'
  $projectA    = '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65'
  $projectAKey = '0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a'
  $projectB    = '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc'
  $projectBKey = '0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba'
  $eligible = @($alice,$bob,$carol)

  $root       = (node scripts/local-merkle.mjs root @eligible).Trim()
  $proofAlice = (node scripts/local-merkle.mjs proof $alice @eligible).Trim()
  $proofBob   = (node scripts/local-merkle.mjs proof $bob @eligible).Trim()
  $proofCarol = (node scripts/local-merkle.mjs proof $carol @eligible).Trim()

  $latest = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
  $start = $latest + 5
  $end   = $latest + 200
  $createOut = & $forge create --rpc-url $rpc --private-key $opKey --broadcast `
    contracts/src/QuadraticFundingRound.sol:QuadraticFundingRound `
    --constructor-args $operator $root $start $end 2>&1
  if ($LASTEXITCODE -ne 0) { throw "forge create failed:`n$($createOut | Out-String)" }
  $createText = ($createOut | Out-String)
  $contract = ([regex]::Match($createText,'Deployed to:\s*(0x[a-fA-F0-9]{40})')).Groups[1].Value
  $deployTx = ([regex]::Match($createText,'Transaction hash:\s*(0x[a-fA-F0-9]{64})')).Groups[1].Value
  $deployBlock = [int64]((Invoke-Cast @('receipt',$deployTx,'blockNumber','--rpc-url',$rpc)).Trim())
  if (-not $contract) { throw "Could not parse deployed address`n$createText" }
  Write-Host "Deployed $contract at block $deployBlock (tx $deployTx)."

  $txRegA = Send-Tx $opKey $contract 'registerProject(address,string,string)' @($projectA,'Project A - Local Docs','ipfs://project-a') ''
  $txRegB = Send-Tx $opKey $contract 'registerProject(address,string,string)' @($projectB,'Project B - Local Workshops','ipfs://project-b') ''
  $txFund = Send-Tx $opKey $contract 'fundPool()' @() '100ether'

  $nowTs = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
  $targetTs = [Math]::Max($start + 1, $nowTs + 1)
  Invoke-Cast @('rpc','evm_setNextBlockTimestamp',[string]$targetTs,'--rpc-url',$rpc) | Out-Null
  Invoke-Cast @('rpc','evm_mine','--rpc-url',$rpc) | Out-Null

  $txA1 = Send-Tx $aliceKey $contract 'contribute(uint256,bytes32[])' @('0',$proofAlice) '1ether'
  $txA2 = Send-Tx $aliceKey $contract 'contribute(uint256,bytes32[])' @('0',$proofAlice) '1ether' # repeat same contributor
  $txA3 = Send-Tx $bobKey   $contract 'contribute(uint256,bytes32[])' @('0',$proofBob)   '1ether'
  $txB1 = Send-Tx $carolKey $contract 'contribute(uint256,bytes32[])' @('1',$proofCarol) '4ether'

  $nowTs2 = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
  $targetEndTs = [Math]::Max($end + 1, $nowTs2 + 1)
  Invoke-Cast @('rpc','evm_setNextBlockTimestamp',[string]$targetEndTs,'--rpc-url',$rpc) | Out-Null
  Invoke-Cast @('rpc','evm_mine','--rpc-url',$rpc) | Out-Null
  $txFinalize = Send-Tx $opKey $contract 'finalize()' @() ''
  $txWithdrawA = Send-Tx $projectAKey $contract 'withdraw(uint256)' @('0') ''
  $txWithdrawB = Send-Tx $projectBKey $contract 'withdraw(uint256)' @('1') ''
  $dupRejected = $false
  try { $null = Send-Tx $projectAKey $contract 'withdraw(uint256)' @('0') '' } catch { $dupRejected = $true }

  $headBlock = [int64]((Invoke-Cast @('block-number','--rpc-url',$rpc)).Trim())
  $scoreA = (Invoke-Cast @('call',$contract,'scoreOf(uint256)(uint256)','0','--rpc-url',$rpc)).Trim()
  $scoreB = (Invoke-Cast @('call',$contract,'scoreOf(uint256)(uint256)','1','--rpc-url',$rpc)).Trim()
  $matchingPool = (Invoke-Cast @('call',$contract,'matchingPool()(uint256)','--rpc-url',$rpc)).Trim()

  # 3) Backend against local Anvil with isolated SQLite DB and indexer enabled.
  #    These env vars are process-local only; no Sepolia config files are touched.
  $env:NODE_ENV='test'
  $env:HOST='127.0.0.1'
  $env:PORT=[string]$apiPort
  $env:LOG_LEVEL='warn'
  $env:DATABASE_PATH=$dbPath
  $env:CHAIN_ID=$chainExpected
  $env:RPC_URL=$rpc
  $env:ROUND_ADDRESS=$contract
  $env:ROUND_START_BLOCK=[string]$deployBlock
  $env:ROUND_NAME='Local E2E Round'
  $env:INDEXER_ENABLED='true'
  $env:INDEXER_POLL_MS='1000'
  $env:INDEXER_CONFIRMATIONS='0'
  $env:INDEXER_BATCH_BLOCKS='5000'
  $env:ADMIN_API_KEY=$adminKey
  $env:CORS_ORIGINS='*'

  $be1 = Start-Backend
  Wait-Healthy
  Write-Host "Backend up (PID $($be1.Id)) at $base; isolated DB $dbPath"

  # 4) Wait until all events are indexed and integrity checks agree.
  Wait-Indexed $contract
  $snapshotBefore = Get-Snapshot $contract

  # 5) Verify data integrity via existing API routes only (no fixture data).
  $round    = Get-Json "$base/api/v1/rounds/$contract" 5
  $projects = Get-Json "$base/api/v1/rounds/$contract/projects?limit=100" 5
  $contribs = Get-Json "$base/api/v1/rounds/$contract/contributions?limit=100" 5
  $results  = Get-Json "$base/api/v1/rounds/$contract/results" 5
  $verify   = Get-Json "$base/api/v1/rounds/$contract/results/verify" 5

  $pA = $results.data.projects | Where-Object { $_.onchainId -eq 0 } | Select-Object -First 1
  $pB = $results.data.projects | Where-Object { $_.onchainId -eq 1 } | Select-Object -First 1

  $checks = [ordered]@{}
  $checks.chain_guard_local = ($round.data.chainId -eq 31337)
  $checks.round_discovered = ($round.data.address.ToLower() -eq $contract.ToLower())
  $checks.projects_discovered = ($projects.meta.total -eq 2)
  $checks.contribution_rows_indexed = ($contribs.meta.total -eq 4)
  $checks.projectA_contributions_wei = ($pA.contributionsWei -eq '3000000000000000000')
  $checks.projectA_unique_contributors = ($pA.uniqueContributors -eq 2)
  $checks.projectB_contributions_wei = ($pB.contributionsWei -eq '4000000000000000000')
  $checks.projectB_unique_contributors = ($pB.uniqueContributors -eq 1)
  $checks.projectA_score_matches_onchain = ($pA.scoreWei -eq '5828427122944727844' -and $pA.onchain.scoreWei -eq '5828427122944727844')
  $checks.projectB_score_matches_onchain = ($pB.scoreWei -eq '4000000000000000000' -and $pB.onchain.scoreWei -eq '4000000000000000000')
  $checks.projectA_match_wei = ($pA.matchWei -eq '59301728038844666596' -and $pA.onchain.matchWei -eq '59301728038844666596')
  $checks.projectB_match_wei = ($pB.matchWei -eq '40698271961155333403' -and $pB.onchain.matchWei -eq '40698271961155333403')
  $checks.match_source_onchain = ($pA.matchSource -eq 'onchain' -and $pB.matchSource -eq 'onchain')
  $checks.round_finalized = ($results.data.round.finalized -eq $true)
  $checks.pool_wei = ($results.data.round.matchingPoolWei -eq '100000000000000000000')
  $checks.total_match_allocated_wei = ($results.data.round.totalMatchAllocatedWei -eq '99999999999999999999')
  $checks.unallocated_pool_wei = ($results.data.round.unallocatedPoolWei -eq '1')
  $checks.withdrawals_indexed = ($pA.withdrawn -eq $true -and $pB.withdrawn -eq $true)
  $checks.withdraw_amounts_indexed = ($pA.withdrawnAmounts.matchWei -eq '59301728038844666596' -and $pB.withdrawnAmounts.matchWei -eq '40698271961155333403')
  $checks.integrity_ok = ($results.data.integrity.ok -eq $true)
  $checks.verify_ok = ($verify.data.integrity.ok -eq $true)
  $checks.verify_scores_match_onchain = ($verify.data.integrity.checks.scoresMatchOnchain -eq $true)
  $checks.verify_matches_match_onchain = ($verify.data.integrity.checks.matchesMatchOnchain -eq $true)
  $checks.duplicate_withdraw_rejected_onchain = $dupRejected

  # 6) Restart/replay: stop backend, rewind last_indexed_block in the isolated DB,
  #    restart, and let the indexer reprocess every event from the deploy block.
  if ($be1 -and -not $be1.HasExited) { Stop-Process -Id $be1.Id -Force; Start-Sleep -Milliseconds 500 }
  $resetOut = & node -e "const D=require('./backend/node_modules/better-sqlite3'); const db=new D(process.argv[1]); db.prepare('UPDATE rounds SET last_indexed_block=0 WHERE chain_id=31337').run(); console.log('reset rows to 0'); db.close();" $dbPath 2>&1
  if ($LASTEXITCODE -ne 0) { throw "DB rewind failed: $($resetOut | Out-String)" }
  $be2 = Start-Backend
  Wait-Healthy
  Wait-Indexed $contract
  $snapshotAfterRestart = Get-Snapshot $contract
  $checks.restart_replay_results_stable = ($snapshotAfterRestart -eq $snapshotBefore)

  # Rerun the indexer twice via the admin sync route; totals must not duplicate.
  $sync1 = Post-Json "$base/api/v1/admin/rounds/$contract/sync"
  $after1 = Get-Json "$base/api/v1/rounds/$contract/contributions?limit=100" 5
  $sync2 = Post-Json "$base/api/v1/admin/rounds/$contract/sync"
  $after2 = Get-Json "$base/api/v1/rounds/$contract/contributions?limit=100" 5
  $snapshotAfterSync = Get-Snapshot $contract
  $checks.replay_no_duplicate_rows = ($after1.meta.total -eq 4 -and $after2.meta.total -eq 4)
  $checks.replay_results_stable = ($snapshotAfterSync -eq $snapshotBefore)
  $checks.rerun_no_new_logs = (([int]$sync2.data.logsProcessed) -eq 0)

  $allPass = (@($checks.Values) | Where-Object { $_ -ne $true }).Count -eq 0
  $report = [ordered]@{
    status = if ($allPass) { 'PASS' } else { 'FAIL' }
    chainId = 31337
    rpc = $rpc
    anvilPid = $anvilProc.Id
    contract = $contract
    deployTx = $deployTx
    deployBlock = $deployBlock
    headBlock = $headBlock
    backend = [ordered]@{ base = $base; dbPath = $dbPath; pid_initial = $be1.Id; pid_restart = $be2.Id }
    onchain = [ordered]@{ scoreA = $scoreA; scoreB = $scoreB; matchingPool = $matchingPool }
    txs = [ordered]@{ regA=$txRegA; regB=$txRegB; fund=$txFund; a1=$txA1; a2_repeat=$txA2; a3=$txA3; b1=$txB1; finalize=$txFinalize; withdrawA=$txWithdrawA; withdrawB=$txWithdrawB }
    snapshotBefore = ($snapshotBefore | ConvertFrom-Json)
    snapshotAfterRestart = ($snapshotAfterRestart | ConvertFrom-Json)
    snapshotAfterSync = ($snapshotAfterSync | ConvertFrom-Json)
    checks = $checks
    replay = [ordered]@{ sync1Logs = $sync1.data.logsProcessed; sync2Logs = $sync2.data.logsProcessed; countAfter1 = $after1.meta.total; countAfter2 = $after2.meta.total }
  }
  $outPath = Join-Path $repo 'deployments/local-e2e-latest.json'
  $report | ConvertTo-Json -Depth 12 | Set-Content -Path $outPath -Encoding UTF8
  Write-Host "Report: $outPath"
  Write-Host ($report | ConvertTo-Json -Depth 12)
  if (-not $allPass) {
    $failed = @($checks.GetEnumerator() | Where-Object { $_.Value -ne $true } | ForEach-Object { $_.Key }) -join ', '
    throw "E2E rehearsal FAILED checks: $failed"
  }
  Write-Host "E2E REHEARSAL PASS"
} finally {
  # Anvil stays up for the whole verification; cleanup happens only at the end
  # (or on failure), and only for processes this script started.
  Cleanup
}
