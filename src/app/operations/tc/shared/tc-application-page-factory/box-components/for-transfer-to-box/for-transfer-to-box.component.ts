import { Component, effect, inject, input, OnInit, output } from '@angular/core'
import { BoxContainerComponent } from '../box-container.component'
import { MatFormField } from '@angular/material/input'
import { MatInput, MatLabel } from '@angular/material/input'
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms'
import { BoxBaseComponent } from '../box-contract'
import { TcApplicationFormDataService } from '../../../../application/tc-application-form/tc-application-form-data.service'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'

@Component({
    selector: 'app-for-transfer-to-box',
    imports: [BoxContainerComponent, MatFormField, MatInput, MatLabel, ReactiveFormsModule],
    templateUrl: './for-transfer-to-box.component.html',
    styleUrl: './for-transfer-to-box.component.scss',
})
export class ForTransferToBoxComponent extends BoxBaseComponent<{ transerTo: string }> implements OnInit {
    // BoxContract implementation (hardcoded; not an @Input)
    readonly box_key = () => 'for_transfer_to'

    // Inputs
    disabled = input<boolean>(false)

    // Outputs
    submitted = output<Record<string, { transerTo: string }>>()
    // optional: emits form value changes
    changed = output<Record<string, { transerTo: string }>>()
    // optional: emits validity/validation status changes
    statusChanged = output<Record<string, { valid: boolean; invalid: boolean; status: string }>>()

    private fb = inject(NonNullableFormBuilder)

    form = this.fb.group({
        transerTo: '',
    })

    constructor() {
        super(inject(TcApplicationFormDataService))
        // handle disabled state
        effect(() => {
            if (this.disabled()) {
                this.form.disable()
            } else {
                this.form.enable()
            }
        })

        // emit value changes (optional for parent to listen) and save to service
        this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(v => {
            this.changed.emit({ [this.box_key()]: v as { transerTo: string } })
            this.saveData() // Auto-save on changes
        })

        // emit validity/status changes (optional)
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

    onSubmit() {
        if (this.form.invalid) return
        this.saveData() // Save to service
        this.submitted.emit(this.export())
    }
}
