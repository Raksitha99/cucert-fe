import { makeRouteMap } from '../../../shared/utils/type-utils'

export const invoicesRouteMap = makeRouteMap({
    invoices: {
        path: 'invoices',
        title: 'Invoice List',
        browserTabTitle: 'Invoices',
    },
    createInvoice: {
        path: 'create-invoice',
        title: 'Create Invoice',
        browserTabTitle: 'Create Invoice',
    },
})
