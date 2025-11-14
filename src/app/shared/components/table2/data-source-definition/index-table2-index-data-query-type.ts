import { FilterByInput, InputMaybe, RangeInput, Scalars, SortByInput } from '../../../../../graphql/graphql.service'

export type IndexTable2IndexDataQueryType = {
    filterBy?: InputMaybe<Array<FilterByInput>>
    from?: InputMaybe<Scalars['Int']['input']>
    limit?: InputMaybe<Scalars['Int']['input']>
    multiMatchQueryOperator?: InputMaybe<Scalars['String']['input']>
    multiMatchQueryType?: InputMaybe<Scalars['String']['input']>
    onFields?: InputMaybe<Array<Scalars['String']['input']>>
    ranges?: InputMaybe<Array<RangeInput>>
    search?: InputMaybe<Scalars['String']['input']>
    sortBy?: InputMaybe<Array<SortByInput>>
}
