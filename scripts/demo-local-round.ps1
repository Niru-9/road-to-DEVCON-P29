# Chorus / road-to-DEVCON-P29 - CH-03 local quadratic funding round demo
# Windows-compatible PowerShell script. Uses local Anvil only.
# NO real private keys. NO public network transactions.

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$cast = "$env:USERPROFILE\.foundry\bin\cast.exe"
$forge = "$env:USERPROFILE\.foundry\bin\forge.exe"
$anvil = "$env:USERPROFILE\.foundry\bin\anvil.exe"
if (!(Test-Path $cast) -or !(Test-Path $forge) -or !(Test-Path $anvil)) {
  throw "Foundry tools not found at $env:USERPROFILE\.foundry\bin"
}

$rpc = 'http://127.0.0.1:8545'
$chainExpected = '31337'

function Invoke-Cast { param([string[]]$CastArgs) 
  $out = & $cast @CastArgs 2>&1
  if ($LASTEXITCODE -ne 0) { throw "cast failed: $($CastArgs -join ' ')`n$out" }
  return ($out | Out-String).Trim()
}

# Safety: refuse public networks
function Assert-LocalRpc {
  $cid = (Invoke-Cast @('chain-id','--rpc-url',$rpc)).Trim()
  if ($cid -ne $chainExpected) { throw "Refusing to run: chain-id is '$cid', expected local Anvil $chainExpected. RPC=$rpc" }
}

# Start Anvil if not running
$anvilProc = $null
$startedAnvil = $false
try {
  $null = Invoke-Cast @('chain-id','--rpc-url',$rpc)
  Assert-LocalRpc
  Write-Host "Using existing Anvil at $rpc (chain 31337)"
} catch {
  Write-Host "Starting local Anvil..."
  $anvilProc = Start-Process -FilePath $anvil -ArgumentList @('--host','127.0.0.1','--port','8545','--chain-id','31337') -PassThru -WindowStyle Hidden
  $startedAnvil = $true
  Start-Sleep -Seconds 2
  Assert-LocalRpc
  Write-Host "Anvil started (PID $($anvilProc.Id))"
}

# Known Anvil default test accounts (local only; NOT real private keys)
$operator = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
$opKey    = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
$alice    = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'
$aliceKey = '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d'
$bob      = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
$bobKey   = '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a'
$carol    = '0x90F79bf6EB2c4f870365E785982E1f101E93b906'
$carolKey = '0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6'
# Payout wallets are also local Anvil default accounts (keys are well-known Anvil test keys; NOT real funds)
$projectA    = '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65' # payout (anvil acct 4)
$projectAKey = '0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a'
$projectB    = '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc' # payout (anvil acct 5)
$projectBKey = '0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba'

$contributors = @($alice,$bob,$carol,$projectA,$projectB) # include payouts not needed; but root must include actual contributors
$eligible = @($alice,$bob,$carol)

# Merkle root/proofs from local helper (uses existing backend viem dep; no network)
$root = (node scripts/local-merkle.mjs root @eligible).Trim()
$proofAlice = (node scripts/local-merkle.mjs proof $alice @eligible).Trim()
$proofBob   = (node scripts/local-merkle.mjs proof $bob @eligible).Trim()
$proofCarol = (node scripts/local-merkle.mjs proof $carol @eligible).Trim()

Write-Host "Eligibility root: $root"
Write-Host "Alice proof: $proofAlice"
Write-Host "Bob proof:   $proofBob"
Write-Host "Carol proof: $proofCarol"

# Deploy fresh round (constructor sets window; must end in future at deploy time)
$latest = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
$start = $latest + 5
$end = $latest + 200
Write-Host "Deploying QuadraticFundingRound (start=$start end=$end now=$latest)"

# Use forge create; --broadcast is local only (Anvil). Constructor: (address owner, bytes32 root, uint64 start, uint64 end) payable
$createOut = & $forge create --rpc-url $rpc --private-key $opKey --broadcast `
  contracts/src/QuadraticFundingRound.sol:QuadraticFundingRound `
  --constructor-args $operator $root $start $end 2>&1
if ($LASTEXITCODE -ne 0) { throw "forge create failed:`n$($createOut | Out-String)" }
$createText = ($createOut | Out-String)
$contract = ([regex]::Match($createText,'Deployed to:\s*(0x[a-fA-F0-9]{40})')).Groups[1].Value
$deployTx = ([regex]::Match($createText,'Transaction hash:\s*(0x[a-fA-F0-9]{64})')).Groups[1].Value
if (-not $contract) { throw "Could not parse deployed address from forge output:`n$createText" }
Write-Host "Deployed contract: $contract"
Write-Host "Deploy tx: $deployTx"

function Send-Tx { param($fromKey,$to,$sig,[string[]]$sigArgs,[string]$value)
  $args = @('send','--rpc-url',$rpc,'--private-key',$fromKey,$to,$sig) + $sigArgs
  if ($value) { $args += @('--value',$value) }
  $out = & $cast @args 2>&1
  if ($LASTEXITCODE -ne 0) { throw "cast send failed ($sig):`n$($out | Out-String)" }
  $txt = ($out | Out-String)
  $txh = ([regex]::Match($txt,'transactionHash\s+(0x[a-fA-F0-9]{64})')).Groups[1].Value
  if (-not $txh) { $txh = ([regex]::Match($txt,'(0x[a-fA-F0-9]{64})')).Groups[1].Value }
  return @{ hash=$txh; raw=$txt }
}

# Register projects
$txRegA = Send-Tx $opKey $contract 'registerProject(address,string,string)' @($projectA,'Project A - Local Docs','ipfs://project-a') ''
$txRegB = Send-Tx $opKey $contract 'registerProject(address,string,string)' @($projectB,'Project B - Local Workshops','ipfs://project-b') ''
Write-Host "Registered A tx: $($txRegA.hash)"
Write-Host "Registered B tx: $($txRegB.hash)"

# Fund matching pool (100 ETH)
$txFund = Send-Tx $opKey $contract 'fundPool()' @() '100ether'
Write-Host "Fund pool tx: $($txFund.hash)"

# Advance to contribution window (Anvil requires strictly increasing timestamp)
$nowTs = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
$targetTs = [Math]::Max($start + 1, $nowTs + 1)
Invoke-Cast @('rpc','evm_setNextBlockTimestamp',[string]$targetTs,'--rpc-url',$rpc) | Out-Null
Invoke-Cast @('rpc','evm_mine','--rpc-url',$rpc) | Out-Null

# Contributions
# Project A: Alice 1 ETH + Alice 1 ETH (same contributor, repeat) + Bob 1 ETH => 2 independent contributors, totals 2 and 1
# Project B: Carol 4 ETH => 1 contributor
$txA1 = Send-Tx $aliceKey $contract 'contribute(uint256,bytes32[])' @('0',$proofAlice) '1ether'
$txA2 = Send-Tx $aliceKey $contract 'contribute(uint256,bytes32[])' @('0',$proofAlice) '1ether' # repeat
$txA3 = Send-Tx $bobKey   $contract 'contribute(uint256,bytes32[])' @('0',$proofBob)   '1ether'
$txB1 = Send-Tx $carolKey $contract 'contribute(uint256,bytes32[])' @('1',$proofCarol) '4ether'
Write-Host "Contrib A1 tx: $($txA1.hash)"
Write-Host "Contrib A2 tx: $($txA2.hash) (repeat same contributor)"
Write-Host "Contrib A3 tx: $($txA3.hash)"
Write-Host "Contrib B1 tx: $($txB1.hash)"

# Capture before finalize/withdraw state
function Get-State {
  $p0 = Invoke-Cast @('call',$contract,'getProject(uint256)((address,string,string,uint256,uint256,bool))','0','--rpc-url',$rpc)
  $p1 = Invoke-Cast @('call',$contract,'getProject(uint256)((address,string,string,uint256,uint256,bool))','1','--rpc-url',$rpc)
  $totalContrib = Invoke-Cast @('call',$contract,'totalContributions()(uint256)','--rpc-url',$rpc)
  $pool = Invoke-Cast @('call',$contract,'matchingPool()(uint256)','--rpc-url',$rpc)
  $score0 = Invoke-Cast @('call',$contract,'scoreOf(uint256)(uint256)','0','--rpc-url',$rpc)
  $score1 = Invoke-Cast @('call',$contract,'scoreOf(uint256)(uint256)','1','--rpc-url',$rpc)
  $balContract = Invoke-Cast @('balance',$contract,'--rpc-url',$rpc)
  $balA = Invoke-Cast @('balance',$projectA,'--rpc-url',$rpc)
  $balB = Invoke-Cast @('balance',$projectB,'--rpc-url',$rpc)
  return @{p0=$p0;p1=$p1;totalContrib=$totalContrib;pool=$pool;score0=$score0;score1=$score1;balContract=$balContract;balA=$balA;balB=$balB}
}

$beforeFinalize = Get-State
# Integer sqrt math (wei): sqrt(2e18)=1414213562, sqrt(1e18)=1000000000, sum=2414213562, scoreA=sum^2=5828427122944727844
# sqrt(4e18)=2000000000, scoreB=4000000000000000000
Write-Host "Score A (expected 5828427122944727844): $($beforeFinalize.score0)"
Write-Host "Score B (expected 4000000000000000000): $($beforeFinalize.score1)"

# Finalize after end
$nowTs2 = [int64]((Invoke-Cast @('block','latest','--field','timestamp','--rpc-url',$rpc)).Trim())
$targetEndTs = [Math]::Max($end + 1, $nowTs2 + 1)
Invoke-Cast @('rpc','evm_setNextBlockTimestamp',[string]$targetEndTs,'--rpc-url',$rpc) | Out-Null
Invoke-Cast @('rpc','evm_mine','--rpc-url',$rpc) | Out-Null
$txFinalize = Send-Tx $opKey $contract 'finalize()' @() ''
Write-Host "Finalize tx: $($txFinalize.hash)"

$afterFinalize = Get-State

# Withdraw
$txWithdrawA = Send-Tx $projectAKey $contract 'withdraw(uint256)' @('0') ''
$txWithdrawB = Send-Tx $projectBKey $contract 'withdraw(uint256)' @('1') ''
Write-Host "Withdraw A tx: $($txWithdrawA.hash)"
Write-Host "Withdraw B tx: $($txWithdrawB.hash)"

# Duplicate withdraw should revert
$dupOk = $true
try {
  $null = Send-Tx $projectAKey $contract 'withdraw(uint256)' @('0') ''
  $dupOk = $false
} catch {
  Write-Host "Duplicate withdraw correctly reverted."
}

$afterWithdraw = Get-State

# Final report
$report = [ordered]@{
  chainId = (Invoke-Cast @('chain-id','--rpc-url',$rpc))
  rpc = $rpc
  contract = $contract
  deployTx = $deployTx
  eligibilityRoot = $root
  projectA = $projectA
  projectB = $projectB
  poolWei = $afterFinalize.pool
  scoreA = $afterFinalize.score0
  scoreB = $afterFinalize.score1
  totalContributions = $afterFinalize.totalContrib
  projectA_state = $afterFinalize.p0
  projectB_state = $afterFinalize.p1
  finalizeTx = $txFinalize.hash
  withdrawA_Tx = $txWithdrawA.hash
  withdrawB_Tx = $txWithdrawB.hash
  duplicateWithdrawRejected = $dupOk
  contribTxs = @{ a1=$txA1.hash; a2_repeat=$txA2.hash; a3=$txA3.hash; b1=$txB1.hash }
}
$reportPath = Join-Path $repo 'deployments/local-anvil-latest.json'
$report | ConvertTo-Json -Depth 6 | Set-Content -Path $reportPath -Encoding UTF8
Write-Host "Report written: $reportPath"

# Print key values
Write-Host "=== SUMMARY ==="
Write-Host "Contract: $contract"
Write-Host "Pool (wei): $($afterFinalize.pool)"
Write-Host "Score A: $($afterFinalize.score0)"
Write-Host "Score B: $($afterFinalize.score1)"
Write-Host "Project A: $($afterFinalize.p0)"
Write-Host "Project B: $($afterFinalize.p1)"
Write-Host "Duplicate withdraw rejected: $dupOk"

if ($startedAnvil -and $anvilProc) {
  Write-Host "Stopping Anvil PID $($anvilProc.Id)"
  Stop-Process -Id $anvilProc.Id -Force -ErrorAction SilentlyContinue
}
