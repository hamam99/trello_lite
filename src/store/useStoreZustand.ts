import { DEFAULT_BOARD_ID } from '../constants';
import { useBoard, useListsForBoard, useStore } from './useStore';

const useStoreZustand = () => {
  const cards = useStore(state => state.cards);
  const addList = useStore(state => state.addList);
  const renameList = useStore(state => state.renameList);
  const deleteList = useStore(state => state.deleteList);
  const addCards = useStore(state => state.addCards);
  const updateCard = useStore(state => state.updateCard);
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

export default useStoreZustand;
