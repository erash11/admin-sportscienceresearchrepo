#!/bin/bash
# macOS: double-click to start the Ask the Library pilot.
cd "$(dirname "$0")" || exit 1
node scripts/start-ask-library-pilot.mjs
status=$?
if [ "$status" -ne 0 ]; then
  echo
  echo "Ask the Library did not start. Take a screenshot of this window and send it to the pilot lead."
  read -r -p "Press Return to close."
fi
exit "$status"
