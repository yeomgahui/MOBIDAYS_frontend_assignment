"use client";

import { useCallback, useMemo, useState } from "react";

import {
  resolveHeaderCheckboxState,
  toggleAllRowsSelection,
  toggleRowSelection,
} from "@/shared/lib/table-selection";
import type { TableHeaderCheckboxState } from "@/shared/ui/table";

export interface UseTableRowSelectionParams {
  rowIds: readonly string[];
}

export interface UseTableRowSelectionResult {
  selectedIds: ReadonlySet<string>;
  headerCheckboxState: TableHeaderCheckboxState;
  handleToggleRow: (rowId: string) => void;
  handleToggleAllRows: () => void;
}

export function useTableRowSelection({
  rowIds,
}: UseTableRowSelectionParams): UseTableRowSelectionResult {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const headerCheckboxState = useMemo<TableHeaderCheckboxState>(() => {
    return resolveHeaderCheckboxState(rowIds, selectedIds);
  }, [rowIds, selectedIds]);

  const handleToggleRow = useCallback((rowId: string) => {
    setSelectedIds((prev) => toggleRowSelection(prev, rowId));
  }, []);

  const handleToggleAllRows = useCallback(() => {
    setSelectedIds((prev) => toggleAllRowsSelection(prev, rowIds));
  }, [rowIds]);

  return {
    selectedIds,
    headerCheckboxState,
    handleToggleRow,
    handleToggleAllRows,
  };
}
