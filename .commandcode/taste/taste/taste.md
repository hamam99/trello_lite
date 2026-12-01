# Taste
- Prefers zustand over React Context/useContext for app state management. Confidence: 0.75
- Wants presentational components to receive state and actions as props from the parent screen instead of calling store hooks (`useStore`) themselves — "move to props". Confidence: 0.6
- For screen-level data, prefers plain React `useState` with local updater functions over zustand selector hooks, even when a store already exists. Confidence: 0.6
- When refactoring, keep old files on disk instead of deleting them, even if they become unused — "dont remove old files". Confidence: 0.85
- When refactoring, prefers the new code to stay as structurally similar as possible to the old code — "make sure the codes as similar as possible with old codes". Confidence: 0.7
- Prefers files to stay scoped to a single concern and to remove unused or unrelated code — e.g. a Realm-only module should not also carry zustand/React wiring. Confidence: 0.65
