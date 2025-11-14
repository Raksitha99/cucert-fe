import { Component, inject } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog'
import { MatButtonModule } from '@angular/material/button'

@Component({
    selector: 'app-psm-delete-dialog',
    imports: [MatIconModule, MatDialogModule, MatButtonModule],
    templateUrl: './psm-delete-dialog.component.html',
    styleUrl: './psm-delete-dialog.component.scss',
})
export class PsmDeleteDialogComponent {
    data = inject<PsmDeleteDialogData>(MAT_DIALOG_DATA)
    dialogRef = inject(MatDialogRef<PsmDeleteDialogComponent>)

    confirmDelete() {
        this.dialogRef.close(true)
    }
}

export type PsmDeleteDialogData = { type: 'program' | 'subprogram' | 'module' }
