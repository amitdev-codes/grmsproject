// Pages/Grievance/Form.tsx
import RegisterForm from '@modules/Grievance/components/register/register-form';
import ReviewForm from '@modules/Grievance/components/review/review-form';
import type { GrievanceFormProps } from '@modules/Grievance/types/grievance';

export default function Form({
    grievance = null,
    ...rest
}: GrievanceFormProps) {
    if (grievance?.id) {
        return <ReviewForm {...rest} grievance={grievance} />;
    }

    return <RegisterForm {...rest} />;
}
