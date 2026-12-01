import { DEFAULT_BOARD_ID } from '../../constants';
import {
  actions,
  useBoard,
  useCards,
  useListsForBoard,
} from './useStoreWatermelonDB';

const useStoreWatermelonDBHelper = () => {
  const cards = useCards();
  const addList = actions.addList;
  const renameList = actions.renameList;
  const deleteList = actions.deleteList;
  const addCards = actions.addCards;
  const updateCard = actions.updateCard;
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

export default useStoreWatermelonDBHelper;
