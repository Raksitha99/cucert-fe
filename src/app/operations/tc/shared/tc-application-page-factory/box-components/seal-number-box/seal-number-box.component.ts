import { Component, effect, inject, input, OnInit, output } from '@angular/core'
import { BoxContainerComponent } from '../box-container.component'
import { MatButton } from '@angular/material/button'
import { NestedListPanelComponent } from '../../../../../../shared/components/nested-list-panel/nested-list-panel.component'
import { BoxBaseComponent } from '../box-contract'
import { FormArray, FormControl, FormGroup, NonNullableFormBuilder } from '@angular/forms'
import { TcApplicationFormDataService } from '../../../../application/tc-application-form/tc-application-form-data.service'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { SealNumberComponent } from './seal-number/seal-number.component'

@Component({
    selector: 'app-seal-number-box',
    imports: [BoxContainerComponent, MatButton, NestedListPanelComponent, SealNumberComponent, SealNumberComponent],
    templateUrl: './seal-number-box.component.html',
    styleUrl: './seal-number-box.component.scss',
})
export class SealNumberBoxComponent extends BoxBaseComponent<{ sealNO: string | null }[]> implements OnInit {
    readonly box_key = () => 'seal_number'

    disabled = input<boolean>(false)

    submitted = output<Record<string, { sealNO: string | null }[]>>()
    changed = output<Record<string, { sealNO: string | null }[]>>()
    statusChanged = output<Record<string, { valid: boolean; invalid: boolean; status: string }>>()

    private fb = inject(NonNullableFormBuilder)
    form = this.fb.group({
        containers: this.fb.array<FormGroup<{ sealNO: FormControl<string | null> }>>([
            this.fb.group({
                sealNO: this.fb.control<string | null>(''),
            }),
        ]),
    })

    constructor() {
        super(inject(TcApplicationFormDataService))

        effect(() => {
            if (this.disabled()) {
                this.form.disable()
            } else {
                this.form.enable()
            }
        })

        // valueChanges
        this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(v => {
            const containers = v.containers as { sealNO: string | null }[]
            this.changed.emit({ [this.box_key()]: containers })
            this.saveData()
        })

        // statusChanges
        this.form.statusChanges.pipe(takeUntilDestroyed()).subscribe(() => {
            this.statusChanged.emit({
                [this.box_key()]: {
                    valid: this.form.valid,
                    invalid: this.form.invalid,
                    status: this.form.status,
                },
            })
        })
    }

    ngOnInit(): void {
        this.loadData()
    }

    // easy getter for your FormArray
    get containerArray() {
        return this.form.get('containers') as FormArray<FormGroup<{ sealNO: FormControl<string | null> }>>
    }

    addForm() {
        const newForm = this.fb.group({
            sealNO: this.fb.control<string | null>(''),
        })
        this.containerArray.push(newForm)
    }

    removeForm(index: number) {
        this.containerArray.removeAt(index)
    }

    getTitle(index: number): string {
        const sealNO = this.containerArray.at(index).get('sealNO')?.value
        return sealNO ? `Seal No: ${sealNO}` : 'Seal Number'
    }

    onSubmit() {
        if (this.form.invalid) return
        this.saveData()
        this.submitted.emit(this.export())
    }
}
