import { Component, inject, Input, OnInit, signal } from '@angular/core'
import { MatInputModule } from '@angular/material/input'
import { MatAutocompleteModule } from '@angular/material/autocomplete'
import { ReactiveFormsModule } from '@angular/forms'
import {
    ClientProgram,
    Configuration,
    CurrenciesGQL,
    Currency,
    PriceList,
    ProfitCenter,
} from '../../../../../../../../graphql/graphql.service'
import { CurrencyPipe } from '@angular/common'
import { CurrencySelectorComponent } from '../../../../../../../shared/components/currency-selector/currency-selector.component'
import { PriceListItemsComponent } from '../../../../shared/price-list-items/price-list-items.component'
import { ProgramSelectorComponent } from '../../../../shared/program-selector/program-selector.component'
import { ContractingItemFormGroup, ProgramsFormGroup } from '../../../../shared/types'

@Component({
    selector: 'app-add-contracting-item',
    imports: [
        MatInputModule,
        MatAutocompleteModule,
        ReactiveFormsModule,
        CurrencyPipe,
        CurrencySelectorComponent,
        PriceListItemsComponent,
        ProgramSelectorComponent,
    ],
    templateUrl: './add-contracting-item.component.html',
    styleUrls: ['./add-contracting-item.component.scss', './../../../../../../../../styles/layout.scss'],
})
export class AddContractingItemComponent implements OnInit {
    private currenciesGQL = inject(CurrenciesGQL)
    private currenciesOptions: Currency[] = []

    protected programOptions = signal<ClientProgram[]>([])
    protected currenciesFilteredOptions = signal<Currency[]>([])
    protected profitCenterFilteredOptions = signal<ProfitCenter[]>([])
    protected programsFilteredOptions = signal<ClientProgram[]>([])

    @Input({ required: true }) contractingItemForm!: ContractingItemFormGroup
    @Input() priceListsOptions = signal<PriceList[]>([])
    @Input() configurationsOptions = signal<Configuration[]>([])
    @Input({ required: true }) programFormGroup!: ProgramsFormGroup

    ngOnInit() {
        this.programOptions.set(this.programFormGroup.controls.programs.value.map(p => p.program) as ClientProgram[])
        this.fetchCurrencies()
        this.filterProfitCenters()

        this.contractingItemForm.valueChanges.subscribe(form => {
            const quantity = form.quantity || 0
            const unitPrice = form.unitPrice || 0
            this.contractingItemForm.controls.netTotal.setValue(quantity * unitPrice, { emitEvent: false })
        })
    }

    protected fetchCurrencies() {
        this.currenciesGQL.fetch().subscribe({
            next: result => {
                const currencies = result.data.currencies as Currency[]
                this.currenciesFilteredOptions.set(currencies)
                this.currenciesOptions = currencies
            },
        })
    }

    protected filterCurrencies(event?: Event) {
        const input = event?.target as HTMLInputElement
        const value = input?.value
        this.currenciesFilteredOptions.set(this.currenciesOptions)

        if (value?.length) {
            this.currenciesFilteredOptions.set(
                this.currenciesOptions.filter((option: Currency) => option.name.toLowerCase().includes(value.toLowerCase()))
            )
        }
    }

    protected filterProfitCenters(event?: Event) {
        const input = event?.target as HTMLInputElement
        const value = input?.value
        const configuration = this.configurationsOptions()[0]

        if (!configuration) {
            this.profitCenterFilteredOptions.set([])
            return
        }

        this.profitCenterFilteredOptions.set((configuration.profitCenters as ProfitCenter[]) || [])

        if (value?.length) {
            if (configuration) {
                this.profitCenterFilteredOptions.set(
                    (configuration.profitCenters as ProfitCenter[]).filter(pc => pc?.name.toLowerCase().includes(value.toLowerCase()))
                )
            }
        }
    }

    protected profitCenterDisplayFn(profitCenter: ProfitCenter): string {
        return profitCenter && profitCenter.name ? profitCenter.name : ''
    }
}
