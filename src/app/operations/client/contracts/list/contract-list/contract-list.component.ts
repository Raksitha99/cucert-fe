import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { ActivatedRoute, Router } from '@angular/router'
import {
    IndexTableComponent,
    IndexTableDataSourceDefinition,
    IndexTableDefinition,
} from '../../../../../shared/components/table/index-table/index-table.component'
import { IndexSearchContractsQuery, Order } from '../../../../../../graphql/graphql.service'
import { ReplaySubject } from 'rxjs'
import { ContractsTableDataType } from '../../shared/types/contracts-index-table.type'
import { ContractsTableService } from '../../../../../shared/services/contracts-table/contracts-table.service'
import { IndexTableIndexDataQueryType } from '../../../../../shared/components/table/index-table-data-source/index/index-table-index-data-query-type'

@Component({
    selector: 'app-contract-list',
    imports: [MatButtonModule, MatIconModule, IndexTableComponent],
    templateUrl: './contract-list.component.html',
    styleUrl: './contract-list.component.scss',
    providers: [ContractsTableService],
})
export class ContractListComponent implements OnInit, OnDestroy {
    private router = inject(Router)
    private activatedRoute = inject(ActivatedRoute)
    private contractsTableService = inject(ContractsTableService)

    protected definition: IndexTableDefinition<ContractsTableDataType>
    protected dataSourceDefinition: IndexTableDataSourceDefinition<IndexSearchContractsQuery, ContractsTableDataType>

    protected clientId = signal<string | null>(this.activatedRoute.parent?.parent?.parent?.snapshot.paramMap.get('clientId') || null)
    private loadTriggerer = new ReplaySubject<void>()

    constructor() {
        this.definition = this.contractsTableService.prepareTableDefinition(this.clientId() as string)
        this.dataSourceDefinition = this.contractsTableService.getSourceDefinition(
            this.clientId() as string,
            this.loadTriggerer,
            this.getQueryVariables.bind(this)
        )
    }

    async navigateToCreateContractComponent() {
        await this.router.navigate(['create-contract'], { relativeTo: this.activatedRoute })
    }

    ngOnInit(): void {
        this.loadTriggerer.next()
    }

    ngOnDestroy() {
        this.loadTriggerer.complete()
    }

    getQueryVariables(queryVariables: IndexTableIndexDataQueryType, clientId?: string) {
        const filterBy = queryVariables['filterBy'] || []
        if (clientId) {
            filterBy.push({
                field: 'client.id',
                value: clientId,
            })
        }
        const sortBy = queryVariables['sortBy'] || []

        if (sortBy.length === 0) {
            sortBy.push({
                field: 'createdDate',
                order: Order.Desc,
            })
        }

        queryVariables['filterBy'] = filterBy
        queryVariables['sortBy'] = sortBy
        return queryVariables
    }
}
