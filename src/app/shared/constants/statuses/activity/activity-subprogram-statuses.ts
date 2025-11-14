import { CertStatus } from '../cert-status'
import { allStatuses, createStatusIfExists } from '../all-statuses'

export const activitySubprogramStatusesMap = createStatusIfExists(
    allStatuses.new,
    allStatuses.applied,
    allStatuses.approved,
    allStatuses['not-approved'],
    allStatuses.certified,
    allStatuses.denied,
    allStatuses.suspended,
    allStatuses.withdrawn,
    allStatuses['request-resignation'],
    allStatuses.resigned
)

export const activitySubprogramStatuses: CertStatus[] = Object.values(activitySubprogramStatusesMap)
