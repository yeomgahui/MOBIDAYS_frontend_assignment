export type HeaderCheckboxState = "checked" | "indeterminate" | "unchecked";

export function resolveHeaderCheckboxState(
  rowIds: readonly string[],
  selectedIds: ReadonlySet<string>,
): HeaderCheckboxState {
  if (rowIds.length === 0) {
    return "unchecked";
  }

  let selectedCount = 0;
  for (const id of rowIds) {
    if (selectedIds.has(id)) {
      selectedCount += 1;
    }
  }

  if (selectedCount === 0) {
    return "unchecked";
  }

  if (selectedCount === rowIds.length) {
    return "checked";
  }

  return "indeterminate";
}

export function toggleRowSelection(
  selectedIds: ReadonlySet<string>,
  rowId: string,
): Set<string> {
  const next = new Set(selectedIds);
  if (next.has(rowId)) {
    next.delete(rowId);
  } else {
    next.add(rowId);
  }
  return next;
}

export function toggleAllRowsSelection(
  selectedIds: ReadonlySet<string>,
  rowIds: readonly string[],
): Set<string> {
  const allSelected =
    rowIds.length > 0 && rowIds.every((rowId) => selectedIds.has(rowId));
  const next = new Set(selectedIds);

  if (allSelected) {
    for (const rowId of rowIds) {
      next.delete(rowId);
    }
    return next;
  }

  for (const rowId of rowIds) {
    next.add(rowId);
  }
  return next;
}
