import { DEFAULT_BOARD_ID } from '../constants';
import {
  useBoard,
  useListsForBoard,
  useStoreOpSQLite,
} from './useStoreOpSQLite';

const useStoreOpSQLiteHelper = () => {
  const cards = useStoreOpSQLite(state => state.cards);
  const addList = useStoreOpSQLite(state => state.addList);
  const renameList = useStoreOpSQLite(state => state.renameList);
  const deleteList = useStoreOpSQLite(state => state.deleteList);
  const addCards = useStoreOpSQLite(state => state.addCards);
  const updateCard = useStoreOpSQLite(state => state.updateCard);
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
  };
};

export default useStoreOpSQLiteHelper;
