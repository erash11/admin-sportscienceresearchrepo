#!/bin/zsh
# Draft and gate-check all 12 stress-test briefs into docs/ask-library-eval/<iteration>/briefs/.
# Usage: zsh docs/ask-library-eval/run-iteration.sh iteration-4
# Resumable: a question whose log already has a "Tier:" line is skipped. 3 run at once.
# The claim audit (fresh Opus reviewers) is a separate step; see README.md.
set -u
cd "${0:A:h}/../.." || exit 1
it="${1:?usage: run-iteration.sh iteration-N}"
out="docs/ask-library-eval/$it/briefs"
mkdir -p "$out"
one() {
  q="$1"; log="$out/$q.log"
  grep -q "^Tier:" "$log" 2>/dev/null && { echo "skip $q"; return; }
  echo "start $q $(date +%T)"
  {
    npm run -s pilot:draft -- "docs/ask-library-eval/requests/$q.json" --out "$out/$q.json" 2>&1
  } > "$log.tmp"
  # Keep the drafter's gate lines; mark a FAIL when no brief came out.
  [ -s "$out/$q.json" ] || echo "FAIL no brief written" >> "$log.tmp"
  mv "$log.tmp" "$log"
  echo "done  $q $(date +%T) $(grep -m1 '^Tier:' "$log" || echo FAIL)"
}
for f in docs/ask-library-eval/requests/*.json; do echo "${f:t:r}"; done | while read q; do
  while [ "$(jobs -r | wc -l)" -ge 3 ]; do sleep 5; done
  one "$q" &
done
wait
echo "ALL DONE $(date +%T)"
