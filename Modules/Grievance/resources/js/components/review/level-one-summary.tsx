// components/review/level-one-summary.tsx
import { InfoItem } from '@/components/layout/info-item';
import { Panel } from '@/components/layout/panel';
import { useTranslation } from '@/hooks/use-translation';
import { useWorkflowForm } from '../../context/workflow-form-context';

export function LevelOneSummary() {
    const { t } = useTranslation();
    const { grievance, channels, caseValue } = useWorkflowForm();

    const sufficient = caseValue('sufficient_information');
    const sufficientLabel =
        sufficient === '1' ? t('Yes') : sufficient === '0' ? t('No') : '';

    const lodgedVia =
        channels.find((channel) => channel.code === caseValue('lodged_via'))
            ?.name || grievance.channel?.name;

    const strategies = caseValue('investigation_strategy')
        .split(',')
        .filter(Boolean)
        .map((strategy) =>
            t(strategy.replaceAll('_', ' ')).replace(/^./, (letter) =>
                letter.toUpperCase(),
            ),
        )
        .join(', ');

    return (
        <Panel title={t('Level 1 acknowledgement and strategy')}>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem label={t('Reference Number')}>
                    <span className="font-mono">{grievance.reference_no}</span>
                </InfoItem>
                <InfoItem label={t('Lodged via')}>{lodgedVia}</InfoItem>
                <InfoItem label={t('Acknowledgement date')}>
                    {caseValue('acknowledgement_date')}
                </InfoItem>
                <InfoItem label={t('Proposed timeframe')}>
                    {caseValue('proposed_timeframe')}
                </InfoItem>
                <InfoItem label={t('Proposed due date')}>
                    {caseValue('proposed_resolution_due_date')}
                </InfoItem>
                <InfoItem label={t('Sufficient information')}>
                    {sufficientLabel}
                </InfoItem>

                {sufficient === '0' && (
                    <>
                        <InfoItem
                            label={t('Additional information required')}
                            wide
                        >
                            {caseValue('additional_information_required')}
                        </InfoItem>
                        <InfoItem label={t('Date complainant notified')}>
                            {caseValue('additional_information_requested_at')}
                        </InfoItem>
                    </>
                )}

                <InfoItem label={t('Investigation strategy')} wide>
                    {strategies}
                </InfoItem>

                {caseValue('investigation_strategy_other') && (
                    <InfoItem label={t('Other strategy')} wide>
                        {caseValue('investigation_strategy_other')}
                    </InfoItem>
                )}

                {caseValue('investigation_stages') && (
                    <InfoItem label={t('Key stages of investigation')} wide>
                        {caseValue('investigation_stages')}
                    </InfoItem>
                )}
            </dl>
        </Panel>
    );
}
