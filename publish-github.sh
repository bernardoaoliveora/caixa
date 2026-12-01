#!/usr/bin/env bash
# =============================================================================
# Script de Publicação Segura no GitHub (Bash / Git Bash)
# Repositório remoto: https://github.com/bernardoaoliveora/caixa.git
# Usuário GitHub: bnwebstudio
# =============================================================================

set -euo pipefail

GITHUB_USER="bnwebstudio"
REMOTE_URL="https://github.com/bernardoaoliveora/caixa.git"
BRANCH="main"

echo "==> [1/4] Verificando repositório Git local..."
if [ ! -d ".git" ]; then
  git init
fi

if [ -z "$(git config user.name || true)" ]; then
  git config user.name "$GITHUB_USER"
  git config user.email "${GITHUB_USER}@users.noreply.github.com"
fi

echo "==> [2/4] Garantindo branch principal '$BRANCH'..."
git branch -M "$BRANCH"

echo "==> [3/4] Vinculando repositório remoto 'origin' -> $REMOTE_URL"
if git remote | grep -q "^origin$"; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

git remote -v

echo "==> [4/4] Publicando commits em origin/$BRANCH..."
git push -u origin "$BRANCH"

echo "==> Publicação concluída com sucesso!"
