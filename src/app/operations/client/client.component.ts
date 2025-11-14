import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'

import { MatIconModule } from '@angular/material/icon'

import { SideNavComponent } from '../../navigation/side-nav/side-nav.component'

import { toSignal } from '@angular/core/rxjs-interop'
import { MatButtonModule } from '@angular/material/button'
import { map } from 'rxjs/operators'
import { mainAppRouteMap } from '../../app.route.map'
import { SideNavLinkComponent } from '../../navigation/side-nav/side-nav-link/side-nav-link.component'
import { SideNavSectionComponent } from '../../navigation/side-nav/side-nav-section/side-nav-section.component'
import { operationsRouteMap } from '../operations.route-map'
import { applicationsRouteMap } from './application/applications.route-map'
import { auditsRouteMap } from './audits/audits.route-map'
import { certificationDecisionsRouteMap } from './certification-decisions/certification-decisions.route-map'
import { ClientDataService } from './client-data.service'
import { ClientInfoCardComponent } from './client-info-card/client-info-card.component'
import { clientRouteMap } from './client.route-map'
import { massBalanceRouteMap } from './mass-balance/mass-balance.route-map'
import { productsRouteMap } from './scope/products/products.route-map'
import { scopeRouteMap } from './scope/scope.route-map'
import { unitsRouteMap } from './scope/units/units.route-map'

@Component({
    selector: 'app-client',
    imports: [
        SideNavComponent,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        ClientInfoCardComponent,
        SideNavLinkComponent,
        SideNavSectionComponent,
    ],
    templateUrl: './client.component.html',
    styleUrl: './client.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [ClientDataService],
})
export class ClientComponent {
    private router = inject(Router)
    private activatedRoute = inject(ActivatedRoute)
    private readonly clientDataService = inject(ClientDataService)

    readonly routeMap = clientRouteMap
    readonly applicationsRouteMap = applicationsRouteMap
    readonly scopeRouteMap = scopeRouteMap

    clientId = toSignal<undefined | string>(this.activatedRoute.params.pipe(map((params: Params) => params['clientId'] as string)))

    async navigateToClientList() {
        await this.router.navigate([mainAppRouteMap.operations.path, operationsRouteMap.clientList.path])
    }

    protected readonly unitsRouteMap = unitsRouteMap
    protected readonly productsRouteMap = productsRouteMap
    protected readonly certificationDecisionsRouteMap = certificationDecisionsRouteMap
    protected readonly massBalanceRouteMap = massBalanceRouteMap
    protected readonly auditsRouteMap = auditsRouteMap

    constructor() {
        effect(() => {
            const clientId = this.clientId()
            if (clientId) {
                this.clientDataService?.clientId.set(clientId)
            }
        })
    }
}
