import { Component, effect, inject, input, OnInit, output } from '@angular/core'
import { BoxContainerComponent } from '../box-container.component'
import { BoxBaseComponent } from '../box-contract'
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms'
import { TcApplicationFormDataService } from '../../../../application/tc-application-form/tc-application-form-data.service'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { MatError, MatFormField } from '@angular/material/form-field'
import { MatInput, MatLabel } from '@angular/material/input'

@Component({
    selector: 'app-country-of-destination-box',
    imports: [BoxContainerComponent, FormsModule, MatError, MatFormField, MatInput, MatLabel, ReactiveFormsModule],
    templateUrl: './country-of-destination-box.component.html',
    styleUrl: './country-of-destination-box.component.scss',
})
export class CountryOfDestinationBoxComponent
    extends BoxBaseComponent<{ country_of_destination: string; point_of_destination: string }>
    implements OnInit
{
    readonly box_key = () => 'country_of_destination'
    disabled = input<boolean>(false)

    submitted = output<Record<string, { country_of_destination: string; point_of_destination: string }>>()
    changed = output<Record<string, { country_of_destination: string; point_of_destination: string }>>()
    statusChanged = output<Record<string, { valid: boolean; invalid: boolean; status: string }>>()

    private fb = inject(NonNullableFormBuilder)
    form = this.fb.group({
        country_of_destination: '',
        point_of_destination: '',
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

        this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(v => {
            this.changed.emit({ [this.box_key()]: v as { country_of_destination: string; point_of_destination: string } })
            this.saveData()
        })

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
        this.saveData()
        this.submitted.emit(this.export())
    }
}
