import { inject, Injectable } from '@angular/core'
// eslint-disable-next-line no-restricted-imports
import { MatSnackBar, MatSnackBarConfig, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar'

@Injectable({ providedIn: 'root' })
export class CertSnackBarService {
    private snackBar = inject(MatSnackBar)

    private baseConfig(panelClass: string, duration = 3000): MatSnackBarConfig {
        const verticalPosition: MatSnackBarVerticalPosition = 'bottom'
        const horizontalPosition: MatSnackBarHorizontalPosition = 'center'

        return {
            duration,
            verticalPosition,
            horizontalPosition,
            panelClass: [panelClass],
        }
    }

    openSuccess(message: string, duration?: number) {
        return this.snackBar.open(message, '', this.baseConfig('success-snackbar', duration))
    }

    openWarning(message: string, duration?: number) {
        return this.snackBar.open(message, '', this.baseConfig('warning-snackbar', duration))
    }

    openError(message: string, duration?: number) {
        return this.snackBar.open(message, '', this.baseConfig('error-snackbar', duration))
    }
}
