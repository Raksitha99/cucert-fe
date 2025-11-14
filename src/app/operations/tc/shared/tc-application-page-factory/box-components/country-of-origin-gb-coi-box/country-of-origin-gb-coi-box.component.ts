import { Component, effect, inject, input, OnInit, output } from '@angular/core'
import { BoxContainerComponent } from '../box-container.component'
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms'
import { MatError, MatFormField } from '@angular/material/form-field'
import { MatInput, MatLabel } from '@angular/material/input'
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete'
import { BoxBaseComponent } from '../box-contract'
import { TcApplicationFormDataService } from '../../../../application/tc-application-form/tc-application-form-data.service'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { MatSelectModule } from '@angular/material/select'

@Component({
    selector: 'app-country-of-origin-gb-coi-box',
    imports: [
        BoxContainerComponent,
        FormsModule,
        MatError,
        MatFormField,
        MatInput,
        MatLabel,
        MatSelectModule,
        ReactiveFormsModule,
        MatAutocompleteTrigger,
        MatAutocomplete,
    ],
    templateUrl: './country-of-origin-gb-coi-box.component.html',
    styleUrl: './country-of-origin-gb-coi-box.component.scss',
})
export class CountryOfOriginGbCoiBoxComponent extends BoxBaseComponent<{ country: string; point_of_departure: string }> implements OnInit {
    readonly box_key = () => 'country_of_origin_gb_coi'
    disabled = input<boolean>(false)

    Countries = ['India', 'Japan', 'USA']
    filteredCountries: string[] = []

    submitted = output<Record<string, { country: string; point_of_departure: string }>>()
    changed = output<Record<string, { country: string; point_of_departure: string }>>()
    statusChanged = output<Record<string, { valid: boolean; invalid: boolean; status: string }>>()

    private fb = inject(NonNullableFormBuilder)
    form = this.fb.group({
        country: '',
        point_of_departure: '',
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
            this.changed.emit({ [this.box_key()]: v as { country: string; point_of_departure: string } })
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
        this.form.get('country')?.valueChanges.subscribe(value => {
            const filterValue = value?.toLowerCase() || ''
            this.filteredCountries = this.Countries.filter(country => country.toLowerCase().includes(filterValue))
        })
    }

    onSubmit() {
        if (this.form.invalid) return
        this.saveData()
        this.submitted.emit(this.export())
    }
}
