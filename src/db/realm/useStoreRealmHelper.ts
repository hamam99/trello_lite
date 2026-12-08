import { DEFAULT_BOARD_ID } from '../../constants';
import { useBoard, useListsForBoard, useStoreRealm } from './useStoreRealm';

const useStoreRealmHelper = () => {
  const {
    cards,
    addList,
    renameList,
    deleteList,
    addCards,
    updateCard,
    deleteCard,
  } = useStoreRealm();

  const lists = useListsForBoard(DEFAULT_BOARD_ID);
  const board = useBoard(DEFAULT_BOARD_ID);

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
  };
};

export default useStoreRealmHelper;
