import type { RefObject } from 'react'
import type {
  ColDef,
  ColGroupDef,
  GridApi,
  ColumnState,
  MenuItemDef,
  GetRowIdFunc,
} from 'ag-grid-community'

export interface ITableProps<TData> {
  name: string
  isLoading?: boolean
  parentRef: RefObject<ITableRef<TData> | null>
  doSuppressDataInitialization?: boolean
  columnDefs?: (ColDef<TData> | ColGroupDef<TData>)[]
  components?: {
    [p: string]: any
  }
  isTabSelected?: boolean
  showRowCheckBox?: boolean
  exportedDocumentFileName?: string
  detailCellRendererParams?: any
  rowSelectionType?: 'multiRow' | 'singleRow'
  context?: any
  detailCellRenderer?: any
  autoGroupColumnDef?: ColDef<TData>
  isMasterDetail?: boolean
  rowGroupsExpansionType?: 'all' | 'parent' | 'none'
  doRowGroupIncludeFooter?: 'top' | 'bottom'
  groupDisplayType?: 'custom' | 'singleColumn' | 'multipleColumns' | 'groupRows'
  doShowContextMenuDefaultItems?: boolean
  detailTableColumnDefs?: (ColDef<TData> | ColGroupDef<TData>)[]
  isRowMaster?: (data: TData) => boolean
  onRowDoubleClicked?: (data: TData) => void
  detailTableDataInitializer?: (data: TData) => Promise<any[]>
  getContextMenuExtraItems?: (api: GridApi<TData>) => (string | MenuItemDef)[]
  onRowSelected?: (data: TData[]) => void
  isRowSelectable?: (data: TData) => boolean
  getRowId?: GetRowIdFunc<TData>
  totalRowGenerator?: (filteredData: TData[]) => TData[]
  getRowClass?: (data: TData) => any
}

export interface ITableRef<TData> {
  setData: ((data: TData[]) => void) | null
  removeRows: ((data?: TData[]) => void) | null
  updateRows: ((data: TData[]) => void) | null
  exportExcel: ((fileName: string, data: TData[]) => void) | null
  addRows: ((data: TData[]) => void) | null
  getData: (() => TData[] | undefined) | null
  getFilteredData: (() => TData[] | undefined) | null
  setColumnVisibility: ((colIds: string[], isVisible: boolean) => void) | null
  toggleColumnGroup: ((colIds: string[], type: 'add' | 'remove') => void) | null
  getSelectedRows: () => TData[]
  setSelectedRows: (data: TData[], isSelected: boolean) => void
}

export interface IGridState {
  selected: 'custom' | 'default'
  selectedIndex: number
  templates: { label: string; state: ColumnState[] }[]
}

export interface IGridContext {
  grid: { [key: string]: IGridState | undefined }
}

export interface IGridProviderParams {
  children: React.ReactNode
}
