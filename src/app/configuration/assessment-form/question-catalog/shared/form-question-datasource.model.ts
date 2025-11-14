import { FormQuestion } from '../../../../../graphql/graphql.service'
import { CommonDatasource } from '../../shared/common-datasource.model'

export class FormQuestionDataSource extends CommonDatasource<FormQuestion> {
    filterItem(name: string, item: FormQuestion): boolean {
        const regex = new RegExp(name, 'gi')
        const questionName = item?.question?.name || ''
        return regex.test(questionName)
    }

    filter(name: string) {
        const list = name === '' ? this.data : this.data.filter(formQuestion => this.filterItem(name, formQuestion))
        this.dataSubject.next(list)
    }
}
