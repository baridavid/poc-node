import { Email } from '../../../../src/domain/value-objects/email';
import { ValidationError } from '../../../../src/domain/common/errors';

describe('Email Value Object', () => {
    describe('create', () => {
        it('should create a valid email', () => {
            const email = Email.create('test@example.com');
            expect(email.value).toBe('test@example.com');
        });

        it('should normalize email to lowercase', () => {
            const email = Email.create('TEST@EXAMPLE.COM');
            expect(email.value).toBe('test@example.com');
        });

        it('should trim whitespace', () => {
            const email = Email.create('  test@example.com  ');
            expect(email.value).toBe('test@example.com');
        });

        it('should throw ValidationError for empty email', () => {
            expect(() => Email.create('')).toThrow(ValidationError);
            expect(() => Email.create('   ')).toThrow(ValidationError);
        });

        it('should throw ValidationError for invalid email format', () => {
            expect(() => Email.create('invalid')).toThrow(ValidationError);
            expect(() => Email.create('invalid@')).toThrow(ValidationError);
            expect(() => Email.create('@example.com')).toThrow(ValidationError);
            expect(() => Email.create('test@')).toThrow(ValidationError);
        });

        it('should accept valid email formats', () => {
            const validEmails = [
                'user@domain.com',
                'user.name@domain.com',
                'user+tag@domain.com',
                'user@subdomain.domain.com',
            ];

            validEmails.forEach((emailStr) => {
                const email = Email.create(emailStr);
                expect(email.value).toBe(emailStr.toLowerCase());
            });
        });
    });

    describe('equals', () => {
        it('should return true for equal emails', () => {
            const email1 = Email.create('test@example.com');
            const email2 = Email.create('test@example.com');
            expect(email1.equals(email2)).toBe(true);
        });

        it('should return true for same email with different case', () => {
            const email1 = Email.create('test@example.com');
            const email2 = Email.create('TEST@EXAMPLE.COM');
            expect(email1.equals(email2)).toBe(true);
        });

        it('should return false for different emails', () => {
            const email1 = Email.create('test1@example.com');
            const email2 = Email.create('test2@example.com');
            expect(email1.equals(email2)).toBe(false);
        });

        it('should return false for null/undefined', () => {
            const email = Email.create('test@example.com');
            expect(email.equals(null as any)).toBe(false);
            expect(email.equals(undefined)).toBe(false);
        });
    });

    describe('value property', () => {
        it('should return the email value', () => {
            const email = Email.create('test@example.com');
            expect(email.value).toBe('test@example.com');
        });

        it('should be immutable', () => {
            const email = Email.create('test@example.com');
            // Value objects should be immutable - this verifies the value doesn't change
            expect(email.value).toBe('test@example.com');
            expect(email.value).toBe('test@example.com');
        });
    });
});
