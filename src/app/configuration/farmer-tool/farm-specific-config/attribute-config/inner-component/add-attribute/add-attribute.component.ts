import { Component, inject, signal, OnDestroy } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { AttributeConfigService } from '../../../../../../shared/farmer-tool/services/attribute-config.service'

import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatSelectModule } from '@angular/material/select'
import { FormWrapperComponent } from '../../../../../../shared/farmer-tool/components'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatIconModule } from '@angular/material/icon'
import { ActivatedRoute, Router } from '@angular/router'
import { map, finalize, takeUntil, distinctUntilChanged } from 'rxjs/operators'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { CategoriesConfigService } from '../../../../../../shared/farmer-tool/services/categories-config.service'
import { MatAutocompleteModule } from '@angular/material/autocomplete'
import { Subject } from 'rxjs'
import { BottomActionBarComponent } from '../../../../../../shared/farmer-tool/components/bottom-action-bar/bottom-action-bar.component'
import { ConfigAttributesDataTypeGQL } from '../../../../../../../graphql/graphql.service'
import type {
    ConfigCategory,
    AttributeDataTypeResponse,
    ConfigAttribute,
    CreateConfigAttributeInput,
    UpdateConfigAttributeInput,
} from '../../../../../../../graphql/graphql.service'
import { ApolloError } from '@apollo/client/core'
import { CertSnackBarService } from '../../../../../../shared/components/snack-bar/cert-snack-bar.service'

@Component({
    selector: 'app-add-attribute',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatCardModule,
        FormWrapperComponent,
        MatSlideToggleModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatAutocompleteModule,
        BottomActionBarComponent,
    ],
    templateUrl: './add-attribute.component.html',
    styleUrl: './add-attribute.component.scss',
})
export class AddAttributeComponent implements OnDestroy {
    private attributeConfigService = inject(AttributeConfigService)
    private route = inject(ActivatedRoute)
    private router = inject(Router)
    private attributesDataTypeGQL = inject(ConfigAttributesDataTypeGQL)
    private categoriesConfigService = inject(CategoriesConfigService)
    private snackBarService = inject(CertSnackBarService)
    private destroy$ = new Subject<void>()

    attributeForm: FormGroup<{
        attributeName: FormControl<string>
        attributeDesc: FormControl<string>
        category: FormControl<ConfigCategory | null>
        dataType: FormControl<string>
        publish: FormControl<boolean>
        active: FormControl<boolean>
        linkProduct: FormControl<boolean>
        linkCrop: FormControl<boolean>
        linkProgram: FormControl<boolean>
    }> = new FormGroup({
        attributeName: new FormControl('', { nonNullable: true, validators: [Validators.required.bind(null)] }),
        attributeDesc: new FormControl('', { nonNullable: true }),
        category: new FormControl<ConfigCategory | null>(null, [Validators.required]),
        dataType: new FormControl('', { nonNullable: true, validators: [Validators.required.bind(null)] }),
        publish: new FormControl(false, { nonNullable: true }),
        active: new FormControl(true, { nonNullable: true }),
        linkProduct: new FormControl(false, { nonNullable: true }),
        linkCrop: new FormControl(false, { nonNullable: true }),
        linkProgram: new FormControl(false, { nonNullable: true }),
    })
    categories: ConfigCategory[] = []
    private allCategories: ConfigCategory[] = []
    private cropCategories: ConfigCategory[] = []
    dataTypes: AttributeDataTypeResponse[] = []
    isPublish = new FormControl(false)
    loading = signal(false)
    submitting = signal(false)
    attributeIdToEdit = signal<string | null>(null)
    pageStatus = signal('draft')
    private loadingOperations = 0

    constructor() {
        // Fetch attribute data types from GraphQL
        this.startLoadingOperation()
        this.attributesDataTypeGQL
            .fetch()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: res => {
                    this.dataTypes = res.data?.configAttributesDataType || []
                    this.endLoadingOperation()
                },
                error: () => {
                    this.dataTypes = []
                    this.endLoadingOperation()
                },
            })

        // Load all categories once
        this.startLoadingOperation()
        this.loadCategories()

        // Set up toggle group logic
        this.setupToggleGroupLogic()
    }

    private loadAttribute(): void {
        // Watch for route param changes to load attribute
        this.route.paramMap
            .pipe(
                map(p => p.get('id')),
                takeUntil(this.destroy$)
            )
            .subscribe(id => {
                if (!id) {
                    this.clearForm()
                    this.pageStatus.set('draft')
                    return
                }
                this.startLoadingOperation()
                this.attributeIdToEdit.set(id)
                this.attributeConfigService
                    .configAttribute(id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe({
                        next: found => {
                            if (found) {
                                this.setEditAttribute(found as ConfigAttribute)
                                this.pageStatus.set(this.attributeConfigService.getStatusString(found as ConfigAttribute))
                            }
                            this.endLoadingOperation()
                        },
                        error: () => {
                            this.endLoadingOperation()
                        },
                    })
            })
    }

    private loadCategories(): void {
        this.categoriesConfigService
            .configCategoriesPublished({})
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: res => {
                    this.allCategories = (res.data?.configCategories?.elements || []).filter(c => c !== null)
                    this.cropCategories = this.allCategories.filter(c => c.isCrop === true)
                    this.categories = this.allCategories
                    this.endLoadingOperation()
                    this.loadAttribute()
                },
                error: () => {
                    this.allCategories = []
                    this.cropCategories = []
                    this.categories = []
                    this.endLoadingOperation()
                },
            })
    }

    setEditAttribute(attribute: ConfigAttribute): void {
        this.attributeIdToEdit.set(attribute.id)

        // First set the toggle values
        const linkProduct = attribute.linkProduct ?? false
        const linkCrop = attribute.linkCrop ?? false
        const linkProgram = attribute.linkProgram ?? false

        this.attributeForm.patchValue(
            {
                attributeName: attribute.attributeName || '',
                attributeDesc: attribute.attributeDesc || '',
                dataType: attribute.dataType || '',
                publish: attribute.publish ?? false,
                active: attribute.active ?? true,
                linkProduct: linkProduct,
                linkCrop: linkCrop,
                linkProgram: linkProgram,
            },
            { emitEvent: false }
        )

        // Update categories based on toggle state
        if (linkProduct || linkCrop) {
            this.categories = this.cropCategories
        } else {
            this.categories = this.allCategories
        }

        // Find and set the category from the correct list
        const categoryObj = this.categories.find(c => c.id === attribute.category?.id) ?? null
        this.attributeForm.patchValue({ category: categoryObj }, { emitEvent: false })

        // Handle linkProgram logic
        if (linkProgram) {
            const programCategory = this.categories.find(c => c.categoryName === 'Programs')
            if (programCategory) {
                this.attributeForm.patchValue({ category: programCategory }, { emitEvent: false })
            }
            this.attributeForm.get('category')?.disable({ emitEvent: false })
        } else {
            this.attributeForm.get('category')?.enable({ emitEvent: false })
        }
    }

    private updateCategoryList(): void {
        const linkProduct = this.attributeForm.get('linkProduct')?.value
        const linkCrop = this.attributeForm.get('linkCrop')?.value
        const linkProgram = this.attributeForm.get('linkProgram')?.value

        if (linkProduct || linkCrop) {
            // Show only crop categories
            this.categories = this.cropCategories
        } else {
            // Show all categories
            this.categories = this.allCategories
        }

        if (linkProgram) {
            // Find and select Programs category, disable dropdown
            const programCategory = this.categories.find(c => c.categoryName === 'Programs')
            if (programCategory) {
                this.attributeForm.patchValue({ category: programCategory }, { emitEvent: false })
            }
            this.attributeForm.get('category')?.disable({ emitEvent: false })
        } else {
            // Enable dropdown
            this.attributeForm.get('category')?.enable({ emitEvent: false })
        }
    }

    onCancel(): void {
        this.clearForm()
        void this.router.navigate(['.'], { relativeTo: this.route.parent })
    }

    clearForm(): void {
        this.attributeForm.reset(
            {
                attributeName: '',
                attributeDesc: '',
                category: null,
                dataType: '',
                publish: false,
                active: true,
                linkProduct: false,
                linkCrop: false,
                linkProgram: false,
            },
            { emitEvent: false }
        )
        this.attributeIdToEdit.set(null)
        this.categories = this.allCategories
    }

    onSubmit(): void {
        if (this.attributeForm.invalid) return
        this.setLoadingState(true)
        this.submitting.set(true)
        const formValue = this.attributeForm.value
        const id = this.attributeIdToEdit()

        const commonData = {
            attributeName: formValue.attributeName || '',
            attributeDesc: formValue.attributeDesc || '',
            dataType: formValue.dataType || '',
            publish: formValue.publish || false,
            active: formValue.active || true,
            linkProduct: formValue.linkProduct || false,
            linkCrop: formValue.linkCrop || false,
            linkProgram: formValue.linkProgram || false,
            categoryId:
                formValue.category && typeof formValue.category === 'object'
                    ? formValue.category.id
                    : typeof formValue.category === 'string'
                      ? formValue.category
                      : '',
        }

        if (id) {
            const updatePayload: UpdateConfigAttributeInput = {
                attributeId: id,
                ...commonData,
            }
            this.attributeConfigService
                .updateAttribute(updatePayload)
                .pipe(
                    finalize(() => {
                        this.submitting.set(false)
                        this.setLoadingState(false)
                    }),
                    takeUntil(this.destroy$)
                )
                .subscribe({
                    next: () => {
                        void this.router.navigate(['.'], { relativeTo: this.route.parent })
                        this.snackBarService.openSuccess('Attribute updated successfully.')
                    },
                    error: (err: ApolloError) => {
                        console.error('Update failed', err)
                        this.snackBarService.openError('Failed to update attribute.')
                    },
                })
        } else {
            const createPayload: CreateConfigAttributeInput = {
                ...commonData,
            }
            this.attributeConfigService
                .createAttribute(createPayload)
                .pipe(
                    finalize(() => {
                        this.submitting.set(false)
                        this.setLoadingState(false)
                    }),
                    takeUntil(this.destroy$)
                )
                .subscribe({
                    next: () => {
                        void this.router.navigate(['.'], { relativeTo: this.route.parent })
                        this.snackBarService.openSuccess('Attribute created successfully.')
                    },
                    error: (err: ApolloError) => {
                        console.error('Create failed', err)
                        this.snackBarService.openError('Failed to create attribute.')
                    },
                })
        }
    }

    setLoadingState(isLoading: boolean): void {
        if (isLoading) {
            this.attributeForm.disable()
        } else {
            this.attributeForm.enable()
        }
        this.loading.set(isLoading)
    }

    private startLoadingOperation(): void {
        this.loadingOperations++
        if (this.loadingOperations === 1) {
            this.setLoadingState(true)
        }
    }

    private endLoadingOperation(): void {
        if (this.loadingOperations > 0) {
            this.loadingOperations--
            if (this.loadingOperations === 0) {
                this.setLoadingState(false)
            }
        }
    }

    onPublishChange(value: boolean): void {
        this.attributeForm.get('publish')?.setValue(value)
    }

    displayCategoryName(category: ConfigCategory | string | null): string {
        if (category === null || category === undefined) {
            return ''
        }
        if (typeof category === 'string') {
            const foundCategory = this.allCategories.find(c => c.id === category)
            return foundCategory ? foundCategory.categoryName : ''
        }
        return category && category.categoryName ? category.categoryName : ''
    }

    get publishControl(): FormControl | undefined {
        const ctrl = this.attributeForm.get('publish')
        return ctrl instanceof FormControl ? ctrl : undefined
    }

    private setupToggleGroupLogic(): void {
        this.attributeForm
            .get('linkProduct')
            ?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.destroy$))
            .subscribe(value => {
                if (value) {
                    this.attributeForm.patchValue({ linkCrop: false, linkProgram: false }, { emitEvent: false })
                }
                this.updateCategoryList()
            })

        this.attributeForm
            .get('linkCrop')
            ?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.destroy$))
            .subscribe(value => {
                if (value) {
                    this.attributeForm.patchValue({ linkProduct: false, linkProgram: false }, { emitEvent: false })
                }
                this.updateCategoryList()
            })

        this.attributeForm
            .get('linkProgram')
            ?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.destroy$))
            .subscribe(value => {
                if (value) {
                    this.attributeForm.patchValue({ linkProduct: false, linkCrop: false }, { emitEvent: false })
                } else {
                    this.attributeForm.patchValue({ category: null }, { emitEvent: false })
                }
                this.updateCategoryList()
            })
    }

    ngOnDestroy(): void {
        this.destroy$.next()
        this.destroy$.complete()
    }
}
