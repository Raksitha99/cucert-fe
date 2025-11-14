import { Component, input } from '@angular/core'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'

@Component({
    selector: 'app-field-farmer-name',
    standalone: true,
    imports: [MatFormFieldModule, MatInputModule, ReactiveFormsModule],
    template: `
        <mat-form-field class="full-width">
            <mat-label>{{ label() }}</mat-label>
            <input matInput [formControl]="control()" />
            @if (control().hasError('required') && control().touched) {
                <mat-error i18n>Required</mat-error>
            }
        </mat-form-field>
    `,
})
export class FieldFarmerNameComponent {
    label = input.required<string>()
    control = input.required<FormControl<string | null>>()
}
