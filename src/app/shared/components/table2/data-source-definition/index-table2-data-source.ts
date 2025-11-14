import { DataSource } from '@angular/cdk/collections'
import { signal } from '@angular/core'
import { MatPaginator } from '@angular/material/paginator'
import { MatSort, SortDirection } from '@angular/material/sort'
import { ApolloQueryResult } from '@apollo/client'
import { BehaviorSubject, catchError, EMPTY, merge, Observable, Subject, Subscription } from 'rxjs'
import { switchMap, tap } from 'rxjs/operators'
import { FilterByInput, Order, RangeInput } from '../../../../../graphql/graphql.service'
import { IndexTable2IndexDataQueryType } from './index-table2-index-data-query-type'
import { TableFilterContainerValuesChanged } from '../filter/filter-container.component'

export class IndexTable2DataSource<Query, DataType> extends DataSource<DataType> {
    loading = signal(false)
    activeFiltersCount = signal(0)
    fetchTrigger = new Subject<void>()
    private dataSubject = new BehaviorSubject<DataType[]>([])
    private totalHitsSubject = new BehaviorSubject<number>(0)
    private loadErrorSubject = new Subject<void>()
    private subscriptions = new Subscription()

    data$ = this.dataSubject.asObservable()
    totalHits$ = this.totalHitsSubject.asObservable()
    loadError$ = this.loadErrorSubject.asObservable()
    data: DataType[] = []
    private filters: TableFilterContainerValuesChanged | undefined

    constructor(
        private paginator: MatPaginator,
        private sort: MatSort,
        private dataLoader: (queryVariables: IndexTable2IndexDataQueryType) => Observable<ApolloQueryResult<Query>>,
        private fetchedDataParser: (data: ApolloQueryResult<Query>) => { data: Array<DataType> | undefined; totalHits: number }
    ) {
        super()
    }

    connect(): Observable<DataType[]> {
        return this.data$
    }

    prepareSubscriptions(): void {
        this.subscriptions.add(
            merge(this.paginator.page, this.sort.sortChange)
                .pipe(
                    tap(() => {
                        this.fetchTrigger.next()
                    })
                )
                .subscribe()
        )

        this.subscriptions.add(
            this.fetchTrigger
                .pipe(
                    tap(() => {
                        this.loading.set(true)
                    }),
                    switchMap(() => {
                        try {
                            const queryVariables = this.prepareQueryVariables()
                            return this.dataLoader(queryVariables).pipe(
                                catchError(error => {
                                    this.doError(error as unknown)
                                    return EMPTY
                                })
                            )
                        } catch (e) {
                            this.doError(e)
                            return EMPTY
                        }
                    }),
                    tap(() => this.loading.set(false))
                )
                .subscribe(data => {
                    const fetchedDataParser = this.fetchedDataParser(data)
                    this.totalHitsSubject.next(fetchedDataParser.totalHits)
                    this.dataSubject.next(fetchedDataParser.data || [])
                    this.data = fetchedDataParser.data || []
                })
        )
    }

    doError(e: unknown) {
        console.error('Error loading table data:', e)
        this.loading.set(false)
        this.loadErrorSubject.next()
    }

    disconnect(): void {
        this.subscriptions?.unsubscribe()
        this.dataSubject.complete()
        this.fetchTrigger.complete()
        this.loadErrorSubject.complete()
        this.totalHitsSubject.complete()
    }

    filter(event: TableFilterContainerValuesChanged) {
        this.filters = event
        this.fetchTrigger.next()
    }

    reset() {
        this.filters = undefined
        this.paginator.pageIndex = 0
        this.sort.active = ''
        this.sort.direction = ''
        this.sort.sortChange.emit({ active: '', direction: '' })
    }

    load() {
        this.fetchTrigger.next()
    }

    private prepareQueryVariables() {
        let activeFilterCount = 0
        const queryVariables: IndexTable2IndexDataQueryType = {}
        queryVariables.from = this.paginator.pageIndex * this.paginator.pageSize
        queryVariables.limit = this.paginator.pageSize
        if (this.sort.active && this.sort.direction) {
            queryVariables.sortBy = [
                {
                    field: this.sort.active,
                    order: this.getSortDirection(this.sort.direction),
                },
            ]
        }
        if (this.filters) {
            queryVariables.filterBy = []
            queryVariables.ranges = []
            for (const filter of this.filters) {
                if (filter.value?.type === 'filter-by' && filter.value?.value) {
                    const f: FilterByInput = {
                        field: filter.graphqlFilterField,
                        value: filter.value.value + '',
                    }
                    if (filter.value.matchMode) {
                        f.queryType = filter.value.matchMode
                    }
                    activeFilterCount++
                    queryVariables.filterBy.push(f)
                }
                if (filter.value?.type === 'range' && (filter.value?.gte || filter.value?.lte)) {
                    const range: RangeInput = {
                        field: filter.graphqlFilterField,
                    }
                    if (filter.value.gte) {
                        range.gte = filter.value.gte
                    }
                    if (filter.value.lte) {
                        range.lte = filter.value.lte
                    }
                    activeFilterCount++
                    queryVariables.ranges.push(range)
                }
                if (filter.value?.type === 'search' && filter.value?.value) {
                    queryVariables.search = filter.value.value
                    queryVariables.onFields = filter.value.onFields
                }
            }
        }
        this.activeFiltersCount.set(activeFilterCount)
        return queryVariables
    }

    private getSortDirection(direction: SortDirection): Order {
        if (direction === 'asc') {
            return Order.Asc
        } else {
            return Order.Desc
        }
    }
}
