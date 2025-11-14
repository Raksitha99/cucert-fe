import { makeRouteMap } from '../../../shared/utils/type-utils'

export const contractsRouteMap = makeRouteMap({
    contracts: {
        path: 'contracts',
        title: 'Contracts',
        browserTabTitle: 'Contracts',
    },
    createContracts: {
        path: 'create-contract',
        title: 'Create Contract',
        browserTabTitle: 'Create Contract',
    },
    editContract: {
        path: 'edit-contract/:contractId',
        title: 'Edit Contract',
        browserTabTitle: 'Edit Contract',
    },
})
