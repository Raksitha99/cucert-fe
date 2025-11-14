/// <reference types="@angular/localize" />

import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http'
import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core'
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core'
import { MatIconRegistry } from '@angular/material/icon'
import { bootstrapApplication } from '@angular/platform-browser'
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async'
import { provideRouter, withRouterConfig } from '@angular/router'
import { InMemoryCache } from '@apollo/client/core'
import { setContext } from '@apollo/client/link/context'
import { OAuthStorage, provideOAuthClient } from 'angular-oauth2-oidc'
import { provideApollo } from 'apollo-angular'
import { HttpLink } from 'apollo-angular/http'
import { AppComponent } from './app/app.component'

import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field'
import { routes } from './app/app.routes'
import { authInterceptor } from './app/common/auth/auth.interceptor'
import { ConfigData, ConfigService } from './app/config/config.service'
import { CERT_DATE_FORMATS, CertDateAdapter } from './app/shared/utils/cert-date-adapter'
import { environment } from './environments/environment'

fetch(environment.configUrl)
    .then(res => {
        if (!res.ok) {
            alert('Failed to load app configuration!\nPlease contact the system administrator')
            throw new Error('Failed to load app config.json file')
        }
        return res.json()
    })
    .then((configData: ConfigData) => {
        const appConfig: ApplicationConfig = {
            providers: [
                provideAnimationsAsync(),
                provideZoneChangeDetection({ eventCoalescing: true }),
                provideRouter(routes, withRouterConfig({ paramsInheritanceStrategy: 'always' })),
                provideAppInitializer(() => {
                    const matIconRegistry = inject(MatIconRegistry)
                    matIconRegistry.setDefaultFontSetClass('material-symbols-outlined')
                }),
                provideAppInitializer(() => {
                    const configService = inject(ConfigService)

                    return configService.load(configData)
                }),
                provideOAuthClient({
                    resourceServer: {
                        sendAccessToken: true,
                        allowedUrls: configData['authAllowedUrls'],
                    },
                }),
                {
                    provide: OAuthStorage,
                    useFactory: (): OAuthStorage => {
                        return localStorage
                    },
                },
                provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
                provideApollo(() => {
                    const httpLink = inject(HttpLink)

                    // Create the basic http link
                    const http = httpLink.create({
                        uri: configData.apiUrl + '/graphql-federation-gateway',
                    })

                    // Create the auth context
                    const auth = setContext((_, { headers }: { headers?: Record<string, string> }) => {
                        return {
                            headers: {
                                ...headers,
                            },
                        }
                    })

                    return {
                        link: auth.concat(http),
                        cache: new InMemoryCache(),
                    }
                }),
                { provide: DateAdapter, useClass: CertDateAdapter },
                { provide: MAT_DATE_FORMATS, useValue: CERT_DATE_FORMATS },
                { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
                { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
            ],
        }

        bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err))
    })
    .catch((error: unknown) => {
        console.error('Failed to initialize application:', error)
    })
