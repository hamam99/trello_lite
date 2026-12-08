import { DEFAULT_BOARD_ID } from '../../constants';
import { useBoard, useListsForBoard, useStoreDrizzle } from './useStoreDrizzle';

const useStoreDrizzleHelper = () => {
  const cards = useStoreDrizzle(state => state.cards);
  const addList = useStoreDrizzle(state => state.addList);
  const renameList = useStoreDrizzle(state => state.renameList);
  const deleteList = useStoreDrizzle(state => state.deleteList);
  const addCards = useStoreDrizzle(state => state.addCards);
  const updateCard = useStoreDrizzle(state => state.updateCard);
  const deleteCard = useStoreDrizzle(state => state.deleteCard);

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

export default useStoreDrizzleHelper;
