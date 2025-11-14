import { Component, effect, inject, input, signal, TemplateRef, viewChild } from '@angular/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatDatepickerModule } from '@angular/material/datepicker'
import { PsmProgramComponent } from '../../../../../../shared/components/psm/program/psm-program/psm-program.component'
import { SelectableProgram } from '../../../../../../shared/components/psm/program/psm-program-dropdown/psm-program-dropdown.component'
import { SelectedProgram } from '../../../../../../shared/components/psm/program/psm-program-panel-header/psm-program-panel-header.component'
import {
    ApplicationClientProgramsGQL,
    ApplicationProgramsGQL,
    CreateApplicationModulesGQL,
    CreateApplicationProgramsGQL,
    CreateApplicationSubprogramsGQL,
    DeleteApplicationModuleGQL,
    DeleteApplicationProgramGQL,
    DeleteApplicationSubprogramGQL,
    UpdateApplicationProgramStatusGQL,
} from '../../../../../../../graphql/graphql.service'
import { CertSnackBarService } from '../../../../../../shared/components/snack-bar/cert-snack-bar.service'
import { SelectableSubprogram } from '../../../../../../shared/components/psm/subprogram/psm-subprogram-dropdown/psm-subprogram-dropdown.component'
import { SelectedSubprogram } from '../../../../../../shared/components/psm/subprogram/psm-subprogram-panel-header/psm-subprogram-panel-header.component'
import { SelectableModule } from '../../../../../../shared/components/psm/module/psm-module-dropdown/psm-module-dropdown.component'
import { SelectedModule } from '../../../../../../shared/components/psm/module/psm-module-panel-header/psm-module-panel-header.component'
import { SidePanelService } from '../../../../../../shared/components/side-panel/side-panel.service'
import {
    ApplicationListSideBarData,
    ApplicationProgramSideBarComponent,
    ApplicationProgramSideBarResult,
} from './application-program-side-bar/application-program-side-bar.component'
import { StatusComponent } from '../../../../../../shared/components/status/status.component'

@Component({
    selector: 'app-application-psm-selection',
    imports: [
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        MatDatepickerModule,
        PsmProgramComponent,
        StatusComponent,
    ],
    templateUrl: './application-psm-selection.component.html',
    styleUrl: './application-psm-selection.component.scss',
})
export class ApplicationPsmSelectionComponent {
    applicationId = input.required<string | null | undefined>()
    clientId = input.required<string | null | undefined>()
    allSelectableClientPrograms = signal<SelectableProgram[]>([])
    allSelectedApplicationPrograms = signal<SelectedProgram[]>([])
    expandedSelectedProgramId = signal<string | undefined>(undefined)
    expandedSelectedSubprogramId = signal<string | undefined>(undefined)
    savingData = signal<boolean>(false)
    programContent = viewChild('programContent', { read: TemplateRef<{ $implicit: SelectedProgram['contentData'] }> })
    private readonly certSnackBarService = inject(CertSnackBarService)
    private readonly sidePanelService = inject(SidePanelService)
    private readonly applicationProgramsGQL = inject(ApplicationProgramsGQL)
    private readonly applicationClientProgramsGQL = inject(ApplicationClientProgramsGQL)
    private readonly createApplicationProgramsGQL = inject(CreateApplicationProgramsGQL)
    private readonly deleteApplicationProgramsGQL = inject(DeleteApplicationProgramGQL)
    private readonly createApplicationSubprogramsGQL = inject(CreateApplicationSubprogramsGQL)
    private readonly deleteApplicationSubprogramGQL = inject(DeleteApplicationSubprogramGQL)
    private readonly createApplicationModulesGQL = inject(CreateApplicationModulesGQL)
    private readonly deleteApplicationModuleGQL = inject(DeleteApplicationModuleGQL)
    private readonly updateApplicationProgramStatus = inject(UpdateApplicationProgramStatusGQL)

    constructor() {
        effect(() => {
            const clientId = this.clientId()
            if (clientId) {
                this.fetchAllSelectableClientPrograms(clientId)
            }
        })
        effect(() => {
            const applicationId = this.applicationId()
            if (applicationId) {
                this.fetchAllSelectedApplicationPrograms(applicationId)
            }
        })
    }

    onProgramsAdded(event: SelectableProgram[]) {
        const applicationId = this.applicationId()
        if (applicationId && event.length > 0) {
            this.savingData.set(true)
            this.createApplicationProgramsGQL
                .mutate({
                    applicationId: applicationId,
                    input: event.map(program => ({ clientProgramId: program.id })),
                })
                .subscribe({
                    next: result => {
                        this.fetchAllSelectedApplicationPrograms(applicationId)
                        const programs = result.data?.createApplicationPrograms.programs
                        this.expandedSelectedProgramId.set(programs?.[programs?.length - 1]?.id)
                        this.savingData.set(false)
                    },
                    error: () => {
                        this.certSnackBarService.openError($localize`Error while creating application programs`)
                        this.savingData.set(false)
                    },
                })
        }
    }

    onProgramDeleteStarted(event: SelectedProgram) {
        const applicationId = this.applicationId()
        if (applicationId && event.id) {
            this.savingData.set(true)
            this.deleteApplicationProgramsGQL
                .mutate({
                    applicationProgramId: event.id,
                })
                .subscribe({
                    next: () => {
                        this.fetchAllSelectedApplicationPrograms(applicationId)
                        this.savingData.set(false)
                    },
                    error: () => {
                        this.certSnackBarService.openError($localize`Error while deleting application program`)
                        this.savingData.set(false)
                    },
                })
        }
    }

    onProgramEditStarted(event: SelectedProgram) {
        const applicationId = this.applicationId()
        if (applicationId && event.id) {
            this.sidePanelService
                .open<ApplicationProgramSideBarComponent, ApplicationListSideBarData, ApplicationProgramSideBarResult>(
                    ApplicationProgramSideBarComponent,
                    {
                        data: {
                            id: event.id,
                            programName: event.relatedProgram.name,
                            status: event.status,
                        },
                        config: {
                            width: '800px',
                        },
                    }
                )
                ?.afterClosed()
                .subscribe(result => {
                    if (result?.result === 'saved') {
                        if (result.status) {
                            this.savingData.set(true)
                            this.updateApplicationProgramStatus
                                .mutate({
                                    applicationProgramId: event.id,
                                    status: result.status,
                                })
                                .subscribe({
                                    next: () => {
                                        this.fetchAllSelectedApplicationPrograms(applicationId)
                                        this.savingData.set(false)
                                    },
                                    error: () => {
                                        this.certSnackBarService.openError($localize`Error while updating application program status`)
                                        this.savingData.set(false)
                                    },
                                })
                        }
                    }
                })
        }
    }

    onSubprogramsAdded(event: { selectedProgram: SelectedProgram; selectedSubprograms: SelectableSubprogram[] }) {
        const applicationId = this.applicationId()
        if (applicationId && event.selectedSubprograms.length > 0 && event.selectedProgram.id) {
            this.savingData.set(true)
            this.createApplicationSubprogramsGQL
                .mutate({
                    applicationProgramId: event.selectedProgram.id,
                    input: event.selectedSubprograms.map(subprogram => ({
                        clientSubProgramId: subprogram.id,
                    })),
                })
                .subscribe({
                    next: result => {
                        this.fetchAllSelectedApplicationPrograms(applicationId)
                        const subPrograms = result.data?.createApplicationSubPrograms.subPrograms
                        this.expandedSelectedSubprogramId.set(subPrograms?.[subPrograms?.length - 1]?.id)
                        this.savingData.set(false)
                    },
                    error: () => {
                        this.certSnackBarService.openError($localize`Error while creating application subprograms`)
                        this.savingData.set(false)
                    },
                })
        }
    }

    onSubprogramDeleteStarted(event: { selectedProgram: SelectedProgram; selectedSubprogram: SelectedSubprogram }) {
        const applicationId = this.applicationId()
        if (applicationId && event.selectedSubprogram.id) {
            this.savingData.set(true)
            this.deleteApplicationSubprogramGQL
                .mutate({
                    applicationSubProgramId: event.selectedSubprogram.id,
                })
                .subscribe({
                    next: () => {
                        this.fetchAllSelectedApplicationPrograms(applicationId)
                        this.savingData.set(false)
                    },
                    error: () => {
                        this.certSnackBarService.openError($localize`Error while deleting application subprogram`)
                        this.savingData.set(false)
                    },
                })
        }
    }

    onModulesAdded(event: {
        selectedProgram: SelectedProgram
        selectedSubprogram: SelectedSubprogram
        selectedModules: SelectableModule[]
    }) {
        const applicationId = this.applicationId()
        if (applicationId && event.selectedModules.length > 0 && event.selectedSubprogram.id) {
            this.savingData.set(true)
            this.createApplicationModulesGQL
                .mutate({
                    applicationSubProgramId: event.selectedSubprogram.id,
                    input: event.selectedModules.map(module => ({
                        clientModuleId: module.id,
                    })),
                })
                .subscribe({
                    next: () => {
                        this.fetchAllSelectedApplicationPrograms(applicationId)
                        this.savingData.set(false)
                    },
                    error: () => {
                        this.certSnackBarService.openError($localize`Error while creating application modules`)
                        this.savingData.set(false)
                    },
                })
        }
    }

    onModuleDeleteStarted(event: {
        selectedProgram: SelectedProgram
        selectedSubprogram: SelectedSubprogram
        deletedModule: SelectedModule
    }) {
        const applicationId = this.applicationId()
        if (applicationId && event.deletedModule.id) {
            this.savingData.set(true)
            this.deleteApplicationModuleGQL
                .mutate({
                    applicationModuleId: event.deletedModule.id,
                })
                .subscribe({
                    next: () => {
                        this.fetchAllSelectedApplicationPrograms(applicationId)
                        this.savingData.set(false)
                    },
                    error: () => {
                        this.certSnackBarService.openError($localize`Error while deleting application module`)
                        this.savingData.set(false)
                    },
                })
        }
    }

    private fetchAllSelectableClientPrograms(clientId: string) {
        this.savingData.set(true)
        this.allSelectableClientPrograms.set([])
        this.applicationClientProgramsGQL
            .fetch({
                clientId: clientId,
            })
            .subscribe({
                next: result => {
                    this.allSelectableClientPrograms.set(
                        result.data.client.clientPrograms.map(clientProgram => ({
                            id: clientProgram.id,
                            name: clientProgram.program.name,
                            selectableSubprograms:
                                clientProgram.clientSubprograms?.map(clientSubprogram => ({
                                    id: clientSubprogram?.id ?? '',
                                    name: clientSubprogram?.subprogram.name ?? '',
                                    selectableModules:
                                        clientSubprogram?.subprogramModules?.map(subprogramModule => ({
                                            id: subprogramModule?.id ?? '',
                                            name: subprogramModule?.module.name ?? '',
                                        })) ?? [],
                                })) ?? [],
                        }))
                    )
                    this.savingData.set(false)
                },
                error: () => {
                    this.certSnackBarService.openError($localize`Error while fetching client programs`)
                    this.savingData.set(false)
                },
            })
    }

    private fetchAllSelectedApplicationPrograms(applicationId: string) {
        this.savingData.set(true)
        this.applicationProgramsGQL
            .fetch(
                {
                    applicationId: applicationId,
                },
                { fetchPolicy: 'network-only' }
            )
            .subscribe({
                next: result => {
                    this.savingData.set(false)
                    this.allSelectedApplicationPrograms.set(
                        result.data.application.programs.map(applicationProgram => {
                            return {
                                id: applicationProgram.id,
                                relatedProgram: {
                                    id: applicationProgram.clientProgram.id,
                                    name: applicationProgram.clientProgram.program.name,
                                },
                                status: applicationProgram.status,
                                contentData: {
                                    status: applicationProgram.status,
                                },
                                content: this.programContent(),
                                selectedSubprograms: applicationProgram.subPrograms.map(applicationSubprogram => ({
                                    id: applicationSubprogram.id,
                                    status: '',
                                    content: undefined,
                                    contentData: undefined,
                                    relatedSubprogram: {
                                        id: applicationSubprogram.clientSubprogram.id,
                                        name: applicationSubprogram.clientSubprogram.subprogram.name,
                                    },
                                    selectedModules: applicationSubprogram.modules.map(applicationSubprogramModule => ({
                                        id: applicationSubprogramModule.id,
                                        relatedModule: {
                                            id: applicationSubprogramModule.clientModule.id,
                                            name: applicationSubprogramModule.clientModule.module.name,
                                        },
                                        content: undefined,
                                        contentData: undefined,
                                        status: '',
                                    })),
                                })),
                            }
                        })
                    )
                },
                error: () => {
                    this.certSnackBarService.openError($localize`Error while fetching application programs`)
                    this.savingData.set(false)
                },
            })
    }
}
