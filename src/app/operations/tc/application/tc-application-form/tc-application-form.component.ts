import { Component, effect, inject, signal } from '@angular/core'
import { PageStepperComponent } from '../../../../shared/components/page-stepper/page-stepper.component'
import {
    PageStepperContentComponent,
    Step,
} from '../../../../shared/components/page-stepper/page-stepper-content/page-stepper-content.component'
import { PageStepperHeaderComponent } from '../../../../shared/components/page-stepper/page-stepper-header/page-stepper-header.component'
import { MatButtonModule } from '@angular/material/button'
import { PageStepperHelper } from '../../../../shared/components/page-stepper/page-stepper-helper'
import {
    TcApplicationPageFactoryComponent,
    FormOutput,
    PageStructure,
} from '../../shared/tc-application-page-factory/tc-application-page-factory.component'
import { TcApplicationFormStepDefinitionsService } from '../tc-application-form/tc-application-form-step-definitions.service'
import { CommonModule } from '@angular/common'
import { TcGenInfoPageComponent } from './inner-components/tc-gen-info-page/tc-gen-info-page.component'
import { TcApplicationFormDataService } from './tc-application-form-data.service'

@Component({
    selector: 'app-tc-application-form',
    imports: [
        CommonModule,
        PageStepperComponent,
        PageStepperContentComponent,
        PageStepperHeaderComponent,
        MatButtonModule,
        TcApplicationPageFactoryComponent,
        TcGenInfoPageComponent,
    ],
    templateUrl: './tc-application-form.component.html',
    styleUrl: './tc-application-form.component.scss',
    providers: [TcApplicationFormStepDefinitionsService],
})
export class TcApplicationFormComponent {
    // Current step data
    currentStepData = signal<PageStructure | null>(null)

    // Loading and saving states
    saving = signal<boolean>(false)

    protected stepDefinitions = inject(TcApplicationFormStepDefinitionsService)
    protected formDataService = inject(TcApplicationFormDataService)

    constructor() {
        // Initialize steps whenever structure changes (service always prepends General Info)
        effect(() => {
            const structure = this.formDataService.structure()
            this.stepDefinitions.initializeSteps(structure)
            const activeStep = this.stepDefinitions.activeStep()
            if (activeStep && activeStep.id) {
                PageStepperHelper.activateStep(this.stepDefinitions.steps, activeStep)
                this.loadStepData(activeStep.id)
            }
        })
    }

    /**
     * Load data for a specific step
     */
    private loadStepData(stepId: string) {
        // Check if this is the General Info step
        if (this.stepDefinitions.isGeneralInfoStep(stepId)) {
            // For General Info step, we don't need structure data
            this.currentStepData.set(null)
            return
        }

        const structure = this.formDataService.getStructure()
        const stepStructure = structure.find(s => s.title_key === stepId)
        if (stepStructure) {
            this.currentStepData.set(stepStructure)
        }
    }

    /**
     * Handle step click in stepper
     */
    protected setStep(step: Step) {
        this.stepDefinitions.activeStep.set(step)
    }

    /**
     * Navigate to previous step
     */
    protected back() {
        const currentIndex = this.stepDefinitions.steps().findIndex((s: Step) => s.id === this.stepDefinitions.activeStep()?.id)

        if (currentIndex > 0) {
            const previousStep = this.stepDefinitions.steps()[currentIndex - 1]
            if (previousStep) {
                this.stepDefinitions.activeStep.set(previousStep)
            }
        }
    }

    /**
     * Check if current step is the General Info step
     */
    protected isGeneralInfoStep(): boolean {
        const activeStep = this.stepDefinitions.activeStep()
        return activeStep ? this.stepDefinitions.isGeneralInfoStep(activeStep.id) : false
    }

    /**
     * Navigate to next step
     */
    protected next() {
        const currentIndex = this.stepDefinitions.steps().findIndex((s: Step) => s.id === this.stepDefinitions.activeStep()?.id)

        if (currentIndex < this.stepDefinitions.steps().length - 1) {
            const nextStep = this.stepDefinitions.steps()[currentIndex + 1]
            if (nextStep) {
                PageStepperHelper.enableStep(this.stepDefinitions.steps, nextStep)
                this.stepDefinitions.activeStep.set(nextStep)
            }
        }
    }

    /**
     * Handle form output from page factory
     */
    protected onFormOutput(output: FormOutput) {
        const currentStep = this.stepDefinitions.activeStep()
        if (currentStep && !this.stepDefinitions.isGeneralInfoStep(currentStep.id)) {
            // Persist page data via service
            this.formDataService.setPage(currentStep.id, output as unknown as Record<string, Record<string, unknown>>)
        }
    }

    /**
     * Handle form value changes from General Info page
     */
    protected onGeneralInfoFormChange(formValue: { certificationType: string | null }) {
        // If certification type is selected, load and set the corresponding structure via service
        if (formValue.certificationType) {
            console.log('formValue.certificationType', formValue.certificationType)
            this.formDataService.setStructureByCertificationType(formValue.certificationType)
        }
    }

    /**
     * Complete the application
     */
    protected completeApplication() {
        this.saving.set(true)

        // Simulate API call
        setTimeout(() => {
            this.saving.set(false)
            // Here you would typically navigate to a success page or show a success message
        }, 2000)
    }

    /**
     * Check if we can proceed to next step
     */
    protected canProceed(): boolean {
        // Allow navigation; validation rules can be added later if needed
        return true
    }

    /**
     * Check if we can complete the application
     */
    protected canComplete(): boolean {
        const allSteps = this.stepDefinitions.steps()

        // Check if all steps have data (excluding General Info step which may not have form data)
        return allSteps.every((step: Step) => {
            // General Info step doesn't require form data validation
            if (this.stepDefinitions.isGeneralInfoStep(step.id)) {
                return true
            }
            const stepData = this.formDataService.getPage(step.id)
            return stepData && Object.keys(stepData).length > 0
        })
    }

    /**
     * Get current step index
     */
    protected getCurrentStepIndex(): number {
        return this.stepDefinitions.steps().findIndex((s: Step) => s.id === this.stepDefinitions.activeStep()?.id)
    }

    /**
     * Get total steps count
     */
    protected getTotalSteps(): number {
        return this.stepDefinitions.steps().length
    }
}
