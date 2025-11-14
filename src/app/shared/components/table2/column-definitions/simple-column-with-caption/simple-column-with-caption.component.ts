import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import { SimpleColumnWithCaption } from '../column-definitions'
import { BaseColumnComponent } from '../base-column/base-column.component'
import { CertDatePipe } from '../../../../pipes/cert-date.pipe'
import { isDate } from '../column-helpers'

@Component({
    selector: 'app-simple-column-with-caption',
    imports: [CertDatePipe],
    templateUrl: './simple-column-with-caption.component.html',
    styleUrl: './simple-column-with-caption.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleColumnWithCaptionComponent<T> extends BaseColumnComponent<T> {
    column = input.required<SimpleColumnWithCaption<T>>()
    protected readonly isDate = isDate
}
