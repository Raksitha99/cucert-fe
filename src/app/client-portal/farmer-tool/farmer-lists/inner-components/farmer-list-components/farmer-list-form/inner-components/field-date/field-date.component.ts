import { Component, input } from '@angular/core'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatDatepickerModule } from '@angular/material/datepicker'

@Component({
    selector: 'app-field-date',
    standalone: true,
    imports: [MatFormFieldModule, MatInputModule, MatDatepickerModule, ReactiveFormsModule],
    template: `
        <mat-form-field class="full-width">
            <mat-label>{{ label() }}</mat-label>
            <input matInput [matDatepicker]="picker" [formControl]="control()" />
            <mat-hint>{{ hint() }}</mat-hint>
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
            @if (control().hasError('required') && control().touched) {
                <mat-error i18n>Required</mat-error>
            }
        </mat-form-field>
    `,
})
export class FieldDateComponent {
    label = input.required<string>()
    control = input.required<FormControl<Date | null>>()
    hint = input<string>('MM/DD/YYYY')
}
