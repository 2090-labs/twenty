import { useDeleteOneRecord } from '@/object-record/hooks/useDeleteOneRecord';
import { RecordIndexScrollRestoration } from '@/object-record/record-index/components/RecordIndexScrollRestoration';
import { useOpenRecordFromIndexView } from '@/object-record/record-index/hooks/useOpenRecordFromIndexView';
import { RecordTable } from '@/object-record/record-table/components/RecordTable';
import { RecordTableComponentInstance } from '@/object-record/record-table/components/RecordTableComponentInstance';
import { RecordTableContextProvider } from '@/object-record/record-table/components/RecordTableContextProvider';
import { EntityDeleteContext } from '@/object-record/record-table/contexts/EntityDeleteHookContext';
import { useRecordTableSelectAllHotkeys } from '@/object-record/record-table/hooks/useRecordTableSelectAllHotkeys';
import { useActiveRecordTableRow } from '@/object-record/record-table/hooks/useActiveRecordTableRow';
import { useFocusedRecordTableRow } from '@/object-record/record-table/hooks/useFocusedRecordTableRow';
import { RecordTableRecordLimitReloadEffect } from '@/object-record/record-table/virtualization/components/RecordTableRecordLimitReloadEffect';
import { usePanePageScopedId } from '@/pane-page/hooks/usePanePageScopedId';
import { PageFocusId } from '@/types/PageFocusId';
import { ScrollWrapper } from '@/ui/utilities/scroll/components/ScrollWrapper';
import { styled } from '@linaria/react';
import { MOBILE_VIEWPORT } from 'twenty-ui/theme';

const StyledRecordTablePrintBoundary = styled.div`
  display: contents;

  // Otherwise swiping back to the first column triggers iOS back navigation.
  .scroll-wrapper-x-enabled {
    overscroll-behavior-x: contain;
  }

  /* Phones: the table reads as a list. Each row keeps its name and its first other column; the rest is in the record. */
  @media (max-width: ${MOBILE_VIEWPORT}px) {
    .scroll-wrapper-x-enabled:has(.table-cell) {
      overflow-x: hidden !important;
    }

    .scroll-wrapper-x-enabled div:has(.table-cell),
    .scroll-wrapper-x-enabled div:has(.header-cell) {
      max-width: 100%;
      min-width: 0;
      width: 100% !important;
    }

    div:has(> .table-cell) {
      display: flex;
      width: 100% !important;
    }

    div:has(> .table-cell) > * {
      display: none;
    }

    div:has(> .table-cell) > .record-table-column-drag-and-drop {
      display: block;
      flex: none;
    }

    div:has(> .table-cell) > .record-table-column-field-0 {
      box-shadow: none !important;
      display: block;
      flex: 1 1 0;
      max-width: none !important;
      min-width: 0 !important;
      overflow: hidden !important;
      position: static !important;
      width: auto !important;
    }

    div:has(> .table-cell) > .record-table-column-field-0::before,
    div:has(> .table-cell) > .record-table-column-field-0::after {
      display: none !important;
    }

    div:has(> .table-cell) > .record-table-column-field-0 .record-table-cell-content,
    div:has(> .table-cell)
      > .record-table-column-field-0
      > .record-table-cell-content
      > .record-table-cell-display {
      position: static !important;
      width: 100% !important;
    }

    div:has(> .table-cell) > .record-table-column-field-1 {
      display: block;
      flex: 0 1 auto;
      max-width: 44% !important;
      min-width: 0 !important;
      overflow: hidden;
      padding-right: 8px;
      width: auto !important;
    }

    div:has(> .header-cell) {
      display: flex;
      width: 100% !important;
    }

    div:has(> .header-cell) > * {
      display: none;
    }

    div:has(> .header-cell) > .record-table-column-drag-and-drop {
      display: block;
      flex: none;
    }

    div:has(> .header-cell) > .record-table-column-field-0 {
      box-shadow: none !important;
      display: block;
      flex: 1 1 0;
      max-width: none !important;
      min-width: 0 !important;
      overflow: hidden !important;
      position: static !important;
      width: auto !important;
    }

    div:has(> .header-cell) > .record-table-column-field-0::before,
    div:has(> .header-cell) > .record-table-column-field-0::after {
      display: none !important;
    }

    div:has(> .header-cell) > .record-table-column-field-0 .record-table-cell-content,
    div:has(> .header-cell)
      > .record-table-column-field-0
      > .record-table-cell-content
      > .record-table-cell-display {
      position: static !important;
      width: 100% !important;
    }

    div:has(> .header-cell) > .record-table-column-field-1 {
      display: block;
      flex: 0 1 auto;
      max-width: 44% !important;
      min-width: 0 !important;
      overflow: hidden;
      padding-right: 8px;
      width: auto !important;
    }

    div:has(> .table-cell)
      > .record-table-column-field-1
      .record-table-cell-display {
      justify-content: flex-end;
    }
  }

  @media print {
    display: block;
    max-height: calc(100vh / var(--t-zoom, 1));
    overflow: hidden;
  }
`;

type RecordTableWithWrappersProps = {
  objectNameSingular: string;
  recordTableId: string;
  viewBarId: string;
};

export const RecordTableWithWrappers = ({
  objectNameSingular,
  recordTableId,
  viewBarId,
}: RecordTableWithWrappersProps) => {
  const recordIndexFocusId = usePanePageScopedId(PageFocusId.RecordIndex);

  useRecordTableSelectAllHotkeys({
    recordTableId,
    focusId: recordIndexFocusId,
  });

  const { activateRecordTableRow } = useActiveRecordTableRow(recordTableId);
  const { unfocusRecordTableRow } = useFocusedRecordTableRow(recordTableId);
  const { openRecordFromIndexView } = useOpenRecordFromIndexView();

  const handleRecordIdentifierClick = (rowIndex: number, recordId: string) => {
    activateRecordTableRow(rowIndex);
    unfocusRecordTableRow();
    openRecordFromIndexView({ recordId });
  };

  const { deleteOneRecord } = useDeleteOneRecord({ objectNameSingular });

  return (
    <RecordTableComponentInstance recordTableId={recordTableId}>
      <RecordTableContextProvider
        recordTableId={recordTableId}
        viewBarId={viewBarId}
        objectNameSingular={objectNameSingular}
        onRecordIdentifierClick={handleRecordIdentifierClick}
      >
        <EntityDeleteContext.Provider value={deleteOneRecord}>
          <StyledRecordTablePrintBoundary>
            <ScrollWrapper
              componentInstanceId={`record-table-scroll-${recordTableId}`}
            >
              <RecordTableRecordLimitReloadEffect />
              <RecordTable />
              <RecordIndexScrollRestoration />
            </ScrollWrapper>
          </StyledRecordTablePrintBoundary>
        </EntityDeleteContext.Provider>
      </RecordTableContextProvider>
    </RecordTableComponentInstance>
  );
};
