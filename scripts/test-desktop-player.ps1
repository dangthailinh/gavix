param([Parameter(Mandatory)][string]$FixtureDir)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$marker = Join-Path $FixtureDir 'player-open'
$deadline = (Get-Date).AddMinutes(6)
while (!(Test-Path -LiteralPath $marker)) {
    if ((Get-Date) -gt $deadline) { throw 'Timed out waiting for the test player.' }
    Start-Sleep -Milliseconds 300
}
$playerPid = [int](Get-Content -LiteralPath $marker)
$processFilter = [Windows.Automation.PropertyCondition]::new([Windows.Automation.AutomationElement]::ProcessIdProperty, $playerPid)
$scope = [Windows.Automation.TreeScope]
$root = [Windows.Automation.AutomationElement]::RootElement
$deadline = (Get-Date).AddSeconds(65)
while ((Get-Date) -lt $deadline) {
    $windows = $root.FindAll($scope::Children,$processFilter)
    foreach ($window in $windows) {
        if ($window.Current.Name -notlike 'Circuit 15 QA*') { continue }
        $elements = $window.FindAll($scope::Descendants,[Windows.Automation.Condition]::TrueCondition)
        foreach ($element in $elements) {
            if ($element.Current.Name -in @('1 lượt','1 moves')) {
                Set-Content -LiteralPath (Join-Path $FixtureDir 'player-played') -Value 'One move through Windows UI Automation'
                Write-Output 'Circuit 15 accepted a tile move in the test player.'
                return
            }
        }
        $tile = $elements | Where-Object { $_.Current.ControlType -eq [Windows.Automation.ControlType]::Button -and $_.Current.Name -match '^([1-9]|1[0-5])$' -and $_.Current.IsEnabled } | Select-Object -First 1
        if ($tile) { $tile.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke() }
    }
    Start-Sleep -Milliseconds 250
}
throw 'The reviewed game did not confirm a tile move.'
