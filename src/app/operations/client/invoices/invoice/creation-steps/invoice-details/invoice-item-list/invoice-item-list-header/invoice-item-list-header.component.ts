import { Component, Input } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { MatButtonModule } from '@angular/material/button'
import { InvoiceItemForm } from '../../../../shared/types/invoice-details-form.type'
import { CurrencyPipe } from '@angular/common'

@Component({
    selector: 'app-invoice-item-list-header',
    imports: [MatIconModule, MatButtonModule, CurrencyPipe],
    templateUrl: './invoice-item-list-header.component.html',
    styleUrl: './invoice-item-list-header.component.scss',
})
export class InvoiceItemListHeaderComponent {
    @Input({ required: true }) invoiceItemForm!: InvoiceItemForm
}
