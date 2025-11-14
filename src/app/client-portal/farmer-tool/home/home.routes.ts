import { Routes } from '@angular/router'
export const homeRoutes: Routes = [
    {
        path: 'farmer-list',
        loadComponent: () => import('../farmer-lists/farmer-lists.component').then(c => c.FarmerListsComponent),
    },
    {
        path: 'farmer-list/add',
        loadComponent: () =>
            import('../farmer-lists/inner-components/farmer-list-add/farmer-list-add.component').then(c => c.FarmerListAddComponent),
    },
    {
        path: 'farmer-list/:id',
        loadComponent: () => import('../farmer-lists/inner-components/farmer-list/farmer-list.component').then(c => c.FarmerListComponent),
    },
    {
        path: 'farmer-list/:id/compare/:targetId',
        loadComponent: () =>
            import('../farmer-lists/inner-components/farmer-list-compare/farmer-list-compare.component').then(
                c => c.FarmerListCompareComponent
            ),
    },
    {
        path: 'farmer-list/:id/form',
        loadComponent: () =>
            import('../farmer-lists/inner-components/farmer-list-components/farmer-list-form/farmer-list-form.component').then(
                c => c.FarmerListFormComponent
            ),
    },
    {
        path: 'farmer-list/:id/form/:cuid/:plotCode',
        loadComponent: () =>
            import('../farmer-lists/inner-components/farmer-list-components/farmer-list-form/farmer-list-form.component').then(
                c => c.FarmerListFormComponent
            ),
    },
]
