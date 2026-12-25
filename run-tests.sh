#!/usr/bin/env bash
# Runs every check of the CI. RUN_E2E=1 also builds the app and opens it in the smoke test.
set -uo pipefail
cd "$(dirname "$0")" || exit 1

run_step() {
  echo "==> $1"
  shift
  if ! "$@"; then
    echo "FAILED"
    exit 1
  fi
}

run_step "Types" npm run --silent typecheck
run_step "ESLint" npm run --silent lint
run_step "Prettier" npm run --silent format:check
run_step "Prettier in the workflows" node node_modules/prettier/bin/prettier.cjs --check ".github/**/*.yml"
run_step "Audit of what ships with the app" npm audit --omit=dev
run_step "Audit of the build tools" npm audit --audit-level=high
run_step "Unit tests with the coverage floor" npm run --silent unit:coverage

if [[ "${RUN_E2E:-0}" == "1" ]]; then
  run_step "Workers" npm run --silent build:workers
  run_step "Package" npm run --silent package
  if [[ -n "${DISPLAY:-}" ]]; then
    run_step "Smoke test" npm run --silent smoke
    run_step "Smoke test of the development mode" npm run --silent smoke:dev
  else
    run_step "Smoke test" xvfb-run -a npm run --silent smoke
    run_step "Smoke test of the development mode" xvfb-run -a npm run --silent smoke:dev
  fi
fi

echo "ALL GREEN"
