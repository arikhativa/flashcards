import { useState } from 'react';

export function useMultiSelect() {

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const isMultiSelectOn = selectedIds.length > 0;

  const toggleIdSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const clearSelectedIds = () => {
    setSelectedIds([]);
  };

  const isIdSelected = (id: number) => {
    return selectedIds.includes(id);
  };

  return {
    isIdSelected,
    isMultiSelectOn,
    selectedIds,
    // selectedIdsRef,
    toggleIdSelection,
    clearSelectedIds,
    setSelectedIds,
  };
}
