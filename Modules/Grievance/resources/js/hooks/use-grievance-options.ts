// hooks/use-grievance-options.ts
import { useTranslation } from '@/hooks/use-translation';
import type { Option } from '../types/grievance';

export function useGrievanceOptions() {
    const { t } = useTranslation();

    const yesNo: Option[] = [
        { value: '1', label: t('Yes') },
        { value: '0', label: t('No') },
    ];
    const strategy: Option[] = [
        {
            value: 'meeting_with_complainant',
            label: t('Meeting(s) with complainant'),
        },
        { value: 'internal_review', label: t('Internal review') },
        {
            value: 'review_available_material',
            label: t('Review of available materials/documents'),
        },
        { value: 'investigation', label: t('Investigation / Site inspection') },
        {
            value: 'telephone_interview',
            label: t('Telephone interview(s) with complainant'),
        },
        {
            value: 'interview_relevant_persons',
            label: t('Interview with relevant persons'),
        },
        { value: 'other', label: t('Other') },
    ];
    const recommendation: Option[] = [
        { value: 'written_verbal_apology', label: t('Written/verbal apology') },
        { value: 'explanation', label: t('Explanation') },
        {
            value: 'policy_procedure_review',
            label: t('Policy/procedure review'),
        },
        { value: 'change_to_service', label: t('Change to service') },
        { value: 'staff_training', label: t('Staff training') },
        { value: 'other', label: t('Other') },
    ];
    const timeframe: Option[] = [
        { value: 'standard', label: t('Standard (within 30 working days)') },
        { value: 'complex', label: t('Complex (more than 30 working days)') },
    ];

    return { yesNo, strategy, recommendation, timeframe };
}
