/**
 * Base Entity class that all domain entities inherit from.
 * Provides common properties like id and equality comparison.
 */
export abstract class Entity<TId> {
    protected readonly _id: TId;

    constructor(id: TId) {
        this._id = id;
    }

    get id(): TId {
        return this._id;
    }

    equals(entity?: Entity<TId>): boolean {
        if (entity === null || entity === undefined) {
            return false;
        }

        if (this === entity) {
            return true;
        }

        return this._id === entity._id;
    }
}
