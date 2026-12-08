import { DEFAULT_BOARD_ID } from '../../constants';
import { useBoard, useListsForBoard, useStoreZustand } from './useStoreZustand';

const useStoreZustandHelper = () => {
  const cards = useStoreZustand(state => state.cards);
  const addList = useStoreZustand(state => state.addList);
  const renameList = useStoreZustand(state => state.renameList);
  const deleteList = useStoreZustand(state => state.deleteList);
  const addCards = useStoreZustand(state => state.addCards);
  const updateCard = useStoreZustand(state => state.updateCard);
  const deleteCard = useStoreZustand(state => state.deleteCard);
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

export default useStoreZustandHelper;
