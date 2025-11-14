import { Component } from '@angular/core'
import { MatCard } from '@angular/material/card'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'

@Component({
    selector: 'app-colors',
    imports: [MatCard, MatButtonModule, MatIconModule],
    templateUrl: './colors.component.html',
    styleUrl: './colors.component.scss',
})
export class ColorsComponent {}
