import { Injectable, signal } from '@angular/core'
import { DownloadJob, DownloadJobList } from './document-download.model'

/**
 * Can be used to display the download history.
 * Maybe store the history in localStorage or in a database
 */
@Injectable({
    providedIn: 'root',
})
export class DownloadJobHistory {
    jobHistory = signal<DownloadJobList>(new Map())

    updateHistory(id: string, batch: DownloadJob): void {
        this.jobHistory.update(history => {
            const next = new Map(history)
            next.set(id, batch)
            return next
        })
    }
}
