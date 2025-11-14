import { Component, input } from '@angular/core'
import { UpperCasePipe } from '@angular/common'
import { MatTooltipModule } from '@angular/material/tooltip'

@Component({
    selector: 'app-bullet-text',
    imports: [UpperCasePipe, MatTooltipModule],
    templateUrl: './bullet-text.component.html',
    styleUrl: './bullet-text.component.scss',
})
export class BulletTextComponent {
    displayValue = input.required<string | number | undefined | null>()
    colorVariable = input.required<string | undefined | null>()
    tooltip = input<string | undefined | null>()
}
