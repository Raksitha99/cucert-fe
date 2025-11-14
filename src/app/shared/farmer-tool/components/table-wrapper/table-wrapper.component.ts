import { Component, Input } from '@angular/core'
import { PageHeaderComponent } from '../page-header/page-header.component'
import { TableLoadingComponent } from '../table-loading/table-loading.component'

@Component({
    selector: 'app-table-wrapper',
    imports: [PageHeaderComponent, TableLoadingComponent],
    templateUrl: './table-wrapper.component.html',
    styleUrl: './table-wrapper.component.scss',
})
export class TableWrapperComponent {
    @Input() title: string = ''
    @Input() loading: boolean = false
    @Input() submitting: boolean = false
    @Input() showInfoIcon: boolean = false
    @Input() status: string = ''
}
