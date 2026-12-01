# =============================================================================
# Script de Publicação Segura no GitHub (PowerShell)
# Repositório remoto: https://github.com/bernardoaoliveora/caixa.git
# Usuário GitHub: bnwebstudio
# =============================================================================

$ErrorActionPreference = "Stop"

$GITHUB_USER = "bnwebstudio"
$REMOTE_URL = "https://github.com/bernardoaoliveora/caixa.git"
$BRANCH = "main"

Write-Host "==> [1/4] Verificando repositório Git local..." -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
    git init
}

$currentUser = git config user.name
if ([string]::IsNullOrWhiteSpace($currentUser)) {
    git config user.name $GITHUB_USER
    git config user.email "$GITHUB_USER@users.noreply.github.com"
}

Write-Host "==> [2/4] Garantindo branch principal '$BRANCH'..." -ForegroundColor Cyan
git branch -M $BRANCH

Write-Host "==> [3/4] Vinculando repositório remoto 'origin' -> $REMOTE_URL" -ForegroundColor Cyan
$existingRemote = git remote
if ($existingRemote -contains "origin") {
    git remote set-url origin $REMOTE_URL
} else {
    git remote add origin $REMOTE_URL
}

git remote -v

Write-Host "==> [4/4] Publicando commits em origin/$BRANCH..." -ForegroundColor Cyan
git push -u origin $BRANCH

Write-Host "==> Publicação concluída com sucesso!" -ForegroundColor Green
