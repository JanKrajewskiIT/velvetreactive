import type { StoreSetter } from 'solid-js';
import { reconcile } from 'solid-js';

export interface StoreCollectionActions<TItem> {
  add: (item: TItem) => void;
  update: (item: TItem) => void;
  remove: (id: string) => void;
}

export const createStoreCollectionActions = <TItem extends { id: string }>(
  setStore: (...args: never[]) => void,
  key: string,
): StoreCollectionActions<TItem> => {
  const setCollectionStore = setStore as StoreSetter<Record<string, TItem[] | undefined>>;
  const updateItems = (update: (items: TItem[]) => void): void => {
    setCollectionStore((draft) => {
      const items = draft[key];
      if (!Array.isArray(items)) {
        throw new TypeError(`Expected an array at store key ${JSON.stringify(key)}.`);
      }
      update(items);
    });
  };

  return {
    add: (item) => {
      updateItems((items) => {
        items.push(item);
      });
    },
    update: (item) => {
      const applyItem = reconcile<TItem, TItem>(item);
      updateItems((items) => {
        for (const [index, existing] of items.entries()) {
          if (existing.id === item.id) {
            items[index] = applyItem(existing);
          }
        }
      });
    },
    remove: (id) => {
      updateItems((items) => {
        for (let index = items.length - 1; index >= 0; index -= 1) {
          if (items[index]?.id === id) {
            items.splice(index, 1);
          }
        }
      });
    },
  };
};
