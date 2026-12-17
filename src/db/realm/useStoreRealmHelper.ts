import { useState } from 'react';
import { DEFAULT_BOARD_ID } from '../../constants';
import {
  useBoard,
  useCardsForList,
  useFilteredBoard,
  useListsForBoard,
  useStoreRealm,
} from './useStoreRealm';

const useStoreRealmHelper = () => {
  const [query, setQuery] = useState<string>('');

  const {
    cards,
    addList,
    renameList,
    deleteList,
    addCards,
    updateCard,
    deleteCard,
    timingLogs,
  } = useStoreRealm();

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
    filteredList,
    cardsByList,
    query,
    setQuery,
    timingLogs,
  };
};

export default useStoreRealmHelper;


export { useCardsForList as useCardsForListRealm };
