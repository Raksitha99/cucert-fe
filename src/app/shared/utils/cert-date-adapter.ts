import { DatePipe } from '@angular/common'
import { Injectable } from '@angular/core'
import { NativeDateAdapter } from '@angular/material/core'

@Injectable()
export class CertDateAdapter extends NativeDateAdapter {
    pipe: DatePipe = new DatePipe('en-US')

    format(date: Date, displayFormat: unknown): string {
        return this.pipe.transform(date, displayFormat as string) || date.toDateString()
    }
}

export const CERT_DATE_FORMATS = {
    parse: {
        dateInput: 'yyyy-MM-dd',
        timeInput: 'HH:mm',
        dateTimeInput: 'yyyy-MM-dd HH:mm:ss',
    },
    display: {
        dateInput: 'yyyy-MM-dd',
        timeInput: 'HH:mm',
        timeOptionLabel: 'HH:mm',
        monthYearLabel: 'yyyy-MM-dd',
        dateA11yLabel: 'yyyy-MM-dd',
        monthYearA11yLabel: 'yyyy-MM-dd',
    },
}
