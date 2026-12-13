# Taste
- Prefers zustand over React Context/useContext for app state management. Confidence: 0.75
- Wants presentational components to receive state and actions as props from the parent screen instead of calling store hooks (`useStore`) themselves — "move to props". Confidence: 0.6
- Screens should consume shared state and actions from the store helper hook (e.g. `useStoreZustandHelper`) rather than duplicating that state/logic with local `useState` + updater functions — "change the function to use useStoreZustandHelper". Confidence: 0.75
- When refactoring, keep old files on disk instead of deleting them, even if they become unused — "dont remove old files". Confidence: 0.85
- When refactoring, prefers the new code to stay as structurally similar as possible to the old code — "make sure the codes as similar as possible with old codes". Confidence: 0.7
- Prefers files to stay scoped to a single concern and to remove unused or unrelated code — e.g. a Realm-only module should not also carry zustand/React wiring. Confidence: 0.65
- Wants store selector hooks (e.g. `useBoard`, `useListsForBoard`, `useCardsForList`) to read through real Drizzle queries against the DB, not by filtering in-memory store state — "replace these using db query from drizzle". Confidence: 0.7
- Wants data filtering/search logic to live inside the store selector hooks themselves (e.g. `useListsForBoard` taking a query) rather than being derived ad hoc in screens/components — "Add search filter here". Confidence: 0.7
- Cares about performance and treats refactors that make existing behavior slower as a bug to fix, not an acceptable trade-off. Confidence: 0.7
