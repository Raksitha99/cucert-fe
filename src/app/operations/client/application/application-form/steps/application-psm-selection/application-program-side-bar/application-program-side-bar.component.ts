import { Component, inject, OnInit } from '@angular/core'
import { MatIcon } from '@angular/material/icon'
import { SidePanelComponent } from '../../../../../../../shared/components/side-panel/side-panel.component'
import { SidePanelContentComponent } from '../../../../../../../shared/components/side-panel/side-panel-content.component'
import { SidePanelHeaderComponent } from '../../../../../../../shared/components/side-panel/side-panel-header.component'
import { SIDE_PANEL_DATA, SIDE_PANEL_REF, SidePanelRef } from '../../../../../../../shared/components/side-panel/side-panel.service'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatSelectModule } from '@angular/material/select'
import { MatFormFieldModule } from '@angular/material/form-field'
import { applicationProgramStatuses } from '../../../../../../../shared/constants/statuses/application/application-program-statuses'

@Component({
    selector: 'app-application-program-side-bar',
    imports: [
        SidePanelComponent,
        SidePanelContentComponent,
        SidePanelHeaderComponent,
        MatIcon,
        MatFormFieldModule,
        MatSelectModule,
        ReactiveFormsModule,
    ],
    templateUrl: './application-program-side-bar.component.html',
    styleUrl: './application-program-side-bar.component.scss',
})
export class ApplicationProgramSideBarComponent implements OnInit {
    sidePanelData = inject<ApplicationListSideBarData>(SIDE_PANEL_DATA)
    sidePanelRef = inject<SidePanelRef<ApplicationProgramSideBarResult>>(SIDE_PANEL_REF)
    statusControl = new FormControl(this.sidePanelData.status, { nonNullable: true, validators: [Validators.required] })
    statusOptions = applicationProgramStatuses

    ngOnInit() {
        this.sidePanelRef.backDropCloseData = {
            result: 'not-saved',
            status: this.statusControl.value,
        }
        this.statusControl.valueChanges.subscribe(value => {
            this.sidePanelRef.backDropCloseData = {
                result: 'saved',
                status: value,
            }
        })
    }

    close() {
        this.sidePanelRef.close({
            result: this.statusControl.pristine ? 'not-saved' : 'saved',
            status: this.statusControl.value,
        })
    }
}

export type ApplicationListSideBarData = {
    id: string
    status: string
    programName: string
}

export type ApplicationProgramSideBarResult = {
    result: 'saved' | 'not-saved'
    status?: string
}
