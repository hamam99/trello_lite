# Taste

## Tooling

- Prefers zustand over React Context/useContext for app state management. Confidence: 0.75

## Architecture

- Wants presentational components to receive state and actions as props from the parent screen instead of calling store hooks (`useStore`) themselves — "move to props". Confidence: 0.6
- For screen-level data, prefers plain React `useState` with local updater functions over zustand selector hooks, even when a store already exists. Confidence: 0.6

## Workflow

- When refactoring, keep the old module on disk instead of deleting it, even if it becomes unused — "dont remove file useStoreZustand". Confidence: 0.65
