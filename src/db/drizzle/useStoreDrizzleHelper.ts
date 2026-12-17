import { useState } from 'react';
import { DEFAULT_BOARD_ID } from '../../constants';
import {
  useBoard,
  useCardsForList,
  useFilteredBoard,
  useListsForBoard,
  useStoreDrizzle,
} from './useStoreDrizzle';

const useStoreDrizzleHelper = () => {
  const [query, setQuery] = useState<string>('');

  const addList = useStoreDrizzle(state => state.addList);
  const addCards = useStoreDrizzle(state => state.addCards);
  const renameList = useStoreDrizzle(state => state.renameList);
  const deleteList = useStoreDrizzle(state => state.deleteList);
  const updateCard = useStoreDrizzle(state => state.updateCard);
  const deleteCard = useStoreDrizzle(state => state.deleteCard);
  const timingLogs = useStoreDrizzle(state => state.timingLogs);

  const lists = useListsForBoard(DEFAULT_BOARD_ID);
  const board = useBoard(DEFAULT_BOARD_ID);
  const { lists: filteredList, cardsByList } = useFilteredBoard(
    DEFAULT_BOARD_ID,
    query,
  );

  return {
    addList,
    renameList,
    deleteList,
    addCards,
    updateCard,
    lists,
    board,
    deleteCard,
    setQuery,
    query,
    filteredList,
    cardsByList,
    timingLogs,
  };
};

export default useStoreDrizzleHelper;

// Cards are read per list straight from SQLite, so the screen renders them
// through `useCardsForList` (re-exported below) instead of holding a copy here.
export { useCardsForList as useCardsForListDrizzle };
