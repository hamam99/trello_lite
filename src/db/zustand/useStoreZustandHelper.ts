import { useState } from 'react';

import { DEFAULT_BOARD_ID } from '../../constants';
import {
  useBoard,
  useCardsForList,
  useFilteredBoard,
  useListsForBoard,
  useStoreZustand,
} from './useStoreZustand';

const useStoreZustandHelper = () => {
  const [query, setQuery] = useState<string>('');

  const {
    cards,
    addCards,
    addList,
    deleteCard,
    deleteList,
    renameList,
    updateCard,
    timingLogs,
  } = useStoreZustand(state => state);

  const lists = useListsForBoard(DEFAULT_BOARD_ID);
  const board = useBoard(DEFAULT_BOARD_ID);

  const { lists: filteredList, cardsByList } = useFilteredBoard(
    DEFAULT_BOARD_ID,
    query,
  );

  return {
    cards,
    addList,
    renameList,
    deleteList,
    addCards,
    updateCard,
    lists,
    board,
    deleteCard,
    query,
    setQuery,
    filteredList,
    cardsByList,
    timingLogs,
  };
};

export default useStoreZustandHelper;

export { useCardsForList as useCardsForListZustand };
