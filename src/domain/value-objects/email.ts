import { ValueObject } from '../common/value-object';
import { ValidationError } from '../common/errors';

interface EmailProps {
    value: string;
}

/**
 * Email Value Object - represents a validated email address.
 */
export class Email extends ValueObject<EmailProps> {
    private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    private constructor(props: EmailProps) {
        super(props);
    }

    get value(): string {
        return this.props.value;
    }

    static create(email: string): Email {
        const trimmedEmail = email.trim().toLowerCase();

        if (!trimmedEmail) {
            throw new ValidationError(['Email cannot be empty']);
        }

        if (!this.EMAIL_REGEX.test(trimmedEmail)) {
            throw new ValidationError(['Invalid email format']);
        }

        return new Email({ value: trimmedEmail });
    }
}
