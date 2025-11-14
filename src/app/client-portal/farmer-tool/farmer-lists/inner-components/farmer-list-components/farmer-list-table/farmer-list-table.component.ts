import { Component, Input, OnInit, AfterViewInit, ViewChild, OnChanges, Output, EventEmitter, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { MatTableModule } from '@angular/material/table'
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator'
import { MatSortModule } from '@angular/material/sort'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { MatDialog, MatDialogModule } from '@angular/material/dialog'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { SelectionModel } from '@angular/cdk/collections'
import { FarmerChangesDialogComponent, Change } from '../farmer-changes-dialog/farmer-changes-dialog.component'
import { TableWrapperComponent } from '../../../../../../shared/farmer-tool/components/table-wrapper/table-wrapper.component'
import {
    FarmerDataElement,
    HeaderCell,
    FarmerListConfigCustom,
    ChangeDetail,
} from '../../../../../../shared/farmer-tool/types/farmer-data.types'
import { FarmerStatusPanelComponent, StatusChangedEvent } from '../farmer-status-panel/farmer-status-panel.component'

@Component({
    selector: 'app-farmer-list-table',
    imports: [
        CommonModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatIconModule,
        MatButtonModule,
        MatCheckboxModule,
        TableWrapperComponent,
        FarmerStatusPanelComponent,
        MatDialogModule,
    ],
    templateUrl: './farmer-list-table.component.html',
    styleUrl: './farmer-list-table.component.scss',
})
export class FarmerListTableComponent implements OnInit, AfterViewInit, OnChanges {
    @Input() dataSource: FarmerDataElement[] = []
    @Input() config!: FarmerListConfigCustom
    @Input() length: number = 0
    @Input() pageSize: number = 10
    @Input() pageIndex: number = 0
    @Input() pageSizeOptions: number[] = [5, 10, 20]
    @Input() showSelectionColumn: boolean = false
    @Input() selectedFarmers: FarmerDataElement[] = []
    @Input() isCompareMode: boolean = false

    @Output() pageChange = new EventEmitter<PageEvent>()
    @Output() statusChange = new EventEmitter<{ element: FarmerDataElement; statusChange: StatusChangedEvent }>()
    @Output() deleteFarmer = new EventEmitter<FarmerDataElement>()
    @Output() selectionChange = new EventEmitter<FarmerDataElement[]>()
    @Output() editFarmer = new EventEmitter<FarmerDataElement>()
    @ViewChild(MatPaginator) paginator!: MatPaginator
    private dialog = inject(MatDialog)

    flatColumns: string[] = []
    displayedColumns: string[] = []
    headerGroups: HeaderCell[][] = []
    headerRowDefs: string[][] = []
    groupEndColumns: Set<string> = new Set()
    selection = new SelectionModel<FarmerDataElement>(true, [])

    ngOnInit(): void {
        if (this.config) {
            this.buildTable(this.config)
        }
    }

    ngAfterViewInit(): void {
        this.paginator.page.subscribe((event: PageEvent) => this.onPageChange(event))
    }

    ngOnChanges(): void {
        if (this.config) {
            this.buildTable(this.config)
        }
        // Clear selections if selection column is hidden
        if (!this.showSelectionColumn && this.selection.hasValue()) {
            this.selection.clear()
            this.emitSelectionChange()
        }
        // Update selection model based on selectedFarmers input
        this.updateSelectionModel()
    }

    // Update selection model based on selectedFarmers input
    private updateSelectionModel(): void {
        // Clear current selection
        this.selection.clear()

        // Select farmers that are in the selectedFarmers array
        this.dataSource.forEach(farmer => {
            if (this.selectedFarmers.some(selected => this.isSameFarmer(farmer, selected))) {
                this.selection.select(farmer)
            }
        })
    }

    // Check if two farmers are the same based on their CUID
    private isSameFarmer(farmer1: FarmerDataElement, farmer2: FarmerDataElement): boolean {
        const cuid1 = this.getFarmerCUID(farmer1)
        const cuid2 = this.getFarmerCUID(farmer2)
        return cuid1 !== null && cuid2 !== null && cuid1 === cuid2
    }

    // Get farmer CUID from the farmer data element
    private getFarmerCUID(farmer: FarmerDataElement): number | null {
        const uniqueId = farmer['Unique ID'] as Record<string, unknown>
        return (uniqueId?.['CUID'] as number) || null
    }

    buildTable(config: FarmerListConfigCustom): void {
        const staticGroups = config.headersMap
        const groupNames = Object.keys(staticGroups)

        // Header Row 1: group labels
        const headerRow1 = groupNames.map((group: string) => ({
            label: group,
            colspan: staticGroups[group]?.length ?? 0,
            rowspan: 1,
            sticky: false,
        }))
        // Crops group
        const cropConfig = config.farmerCropData
        const cropNames = Object.keys(cropConfig.productHeaders)
        let totalCropCols = 0
        cropNames.forEach((c: string) => {
            totalCropCols += cropConfig.cropAttributes.generalAttributes.length
            totalCropCols += (cropConfig.productHeaders[c]?.length ?? 0) * cropConfig.cropAttributes.productAttributes.length
        })
        headerRow1.push({ label: 'Crops', colspan: totalCropCols, rowspan: 1, sticky: false })

        // Add Selection column header if enabled
        if (this.showSelectionColumn) {
            headerRow1.unshift({ label: 'Master Select', colspan: 1, rowspan: 4, sticky: false })
        }

        // Add Status column header - sticky
        headerRow1.push({ label: 'Status', colspan: 1, rowspan: 4, sticky: true })
        // Add Actions column header - sticky
        headerRow1.push({ label: 'Actions', colspan: 1, rowspan: 4, sticky: true })
        this.headerGroups[0] = headerRow1

        // Header Row 2: sub-group labels
        const headerRow2: HeaderCell[] = []
        // Static columns get rowspan=3 since they span remaining header levels
        groupNames.forEach((group: string) => {
            staticGroups[group]?.forEach((col: string) => headerRow2.push({ label: col, colspan: 1, rowspan: 3, sticky: false }))
        })
        // Crops: each crop spans its nested attribute columns
        cropNames.forEach((c: string) => {
            const generalCount = cropConfig.cropAttributes.generalAttributes.length
            const prodCount = cropConfig.cropAttributes.productAttributes.length
            const categories = cropConfig.productHeaders[c] ?? []
            const leafCount = generalCount + categories.length * prodCount
            headerRow2.push({ label: c, colspan: leafCount, rowspan: 1, sticky: false })
        })
        this.headerGroups[1] = headerRow2

        // Header Row 3: crop-level subheaders
        const headerRow3: HeaderCell[] = []
        cropNames.forEach((c: string) => {
            headerRow3.push({ label: 'Gen Info', colspan: cropConfig.cropAttributes.generalAttributes.length, rowspan: 1, sticky: false })
            cropConfig.productHeaders[c]?.forEach((ph: string) => {
                headerRow3.push({ label: ph, colspan: cropConfig.cropAttributes.productAttributes.length, rowspan: 1, sticky: false })
            })
        })
        this.headerGroups[2] = headerRow3
        // Header Row 4: actual attribute labels
        const headerRow4: HeaderCell[] = []
        cropNames.forEach((c: string) => {
            cropConfig.cropAttributes.generalAttributes.forEach((attr: string) => {
                headerRow4.push({ label: attr, colspan: 1, rowspan: 1, sticky: false })
            })
            cropConfig.productHeaders[c]?.forEach((_ph: string) => {
                cropConfig.cropAttributes.productAttributes.forEach((attr: string) => {
                    headerRow4.push({ label: attr, colspan: 1, rowspan: 1, sticky: false })
                })
            })
        })
        this.headerGroups[3] = headerRow4

        // Build flat column keys for data rows
        const flatCols: string[] = []
        const groupEndCols: string[] = []
        groupNames.forEach((group: string) => {
            staticGroups[group]?.forEach((col: string, idx: number, arr: string[]) => {
                flatCols.push(`${group}.${col}`)
                if (idx === arr.length - 1) {
                    groupEndCols.push(`${group}.${col}`)
                }
            })
        })
        cropNames.forEach((c: string) => {
            // Gen Info
            cropConfig.cropAttributes.generalAttributes.forEach((attr: string, idx: number, arr: string[]) => {
                const colKey = `CROP_DATA.${c}.Gen Info.${attr}`
                flatCols.push(colKey)
                // If last general attribute, mark as group end
                if (idx === arr.length - 1) {
                    groupEndCols.push(colKey)
                }
            })
            // Product headers
            cropConfig.productHeaders[c]?.forEach((ph: string) => {
                cropConfig.cropAttributes.productAttributes.forEach((attr: string, attrIdx: number, attrArr: string[]) => {
                    const colKey = `CROP_DATA.${c}.${ph}.${attr}`
                    flatCols.push(colKey)
                    // If last attribute in product group, mark as group end
                    if (attrIdx === attrArr.length - 1) {
                        groupEndCols.push(colKey)
                    }
                })
            })
        })
        this.flatColumns = flatCols
        // Add selection, status and actions columns to displayed columns
        this.displayedColumns = this.showSelectionColumn ? ['select', ...flatCols, 'status', 'actions'] : [...flatCols, 'status', 'actions']
        this.groupEndColumns = new Set(groupEndCols)

        // Build headerRowDefs for each header row
        this.headerRowDefs = []
        for (let i = 0; i < this.headerGroups.length; i++) {
            // For each header row, create a unique column key for each header cell
            // These keys must match the matColumnDef for the row to render
            this.headerRowDefs[i] = (this.headerGroups[i] ?? []).map((_, idx) => `header${i}_${idx}`)
        }
    }

    // Selection methods
    isAllSelected() {
        const numSelected = this.selection.selected.length
        const numRows = this.dataSource.length
        return numSelected === numRows
    }

    masterToggle() {
        if (this.isAllSelected()) {
            this.selection.clear()
        } else {
            this.dataSource.forEach(row => this.selection.select(row))
        }
        this.emitSelectionChange()
    }

    onRowSelectionChange(row: FarmerDataElement) {
        this.selection.toggle(row)
        this.emitSelectionChange()
    }

    onDeleteFarmer(row: FarmerDataElement) {
        this.deleteFarmer.emit(row)
    }

    isSelected(row: FarmerDataElement): boolean {
        return this.selection.isSelected(row)
    }

    private emitSelectionChange() {
        this.selectionChange.emit(this.selection.selected)
    }

    getCellValue(element: FarmerDataElement, col: string): unknown {
        return col.split('.').reduce<unknown>((value: unknown, key: string) => {
            if (value != null && typeof value === 'object' && key in value) {
                return (value as Record<string, unknown>)[key]
            }
            return undefined
        }, element)
    }

    getStatusValue(element: FarmerDataElement): string | undefined | null {
        // Access status from element._status like how isNewRow accesses element._new
        return element._status || undefined
    }

    getAlignmentClass(col: string): string {
        const colKey = col.toLowerCase()
        // Keyword-based checks
        const rightAligned = [
            'actions',
            'number',
            'date',
            'amount',
            'price',
            'total',
            'qty',
            'quantity',
            'score',
            'rate',
            'balance',
            'percent',
            'currency',
        ]
        const centerAligned = ['status', 'type', 'category', 'gps']
        const leftAligned = ['alphanumeric', 'name', 'code', 'text']

        if (rightAligned.some(key => colKey.includes(key))) return 'right-aligned'
        if (centerAligned.some(key => colKey.includes(key))) return 'center-aligned'
        if (leftAligned.some(key => colKey.includes(key))) return 'left-aligned'
        // Default alignment
        return 'left-aligned'
    }

    isNewRow(element: FarmerDataElement): boolean {
        return element._new === true
    }

    hasChanges(element: FarmerDataElement): boolean {
        return element._changes.length > 0
    }

    isGroupEnd(col: string): boolean {
        return this.groupEndColumns.has(col)
    }

    isStatusColumn(col: string): boolean {
        return col === 'status'
    }

    onStatusChange(element: FarmerDataElement, statusChange: StatusChangedEvent): void {
        // Update the element's status
        element._status = statusChange.newStatus || ''
        // Emit the change to parent component
        this.statusChange.emit({ element, statusChange })
    }

    private onPageChange(event: PageEvent): void {
        this.pageChange.emit(event)
    }
    openCompareDialog(element: FarmerDataElement) {
        const changes: Change[] = element._changes.map((change: ChangeDetail) => ({
            attribute: change.attribute,
            oldValue: change.oldValue,
            newValue: change.newValue,
        }))

        this.dialog.open(FarmerChangesDialogComponent, {
            width: '600px',
            data: changes,
        })
    }
    onEditFarmer(row: FarmerDataElement) {
        this.editFarmer.emit(row)
    }
}
