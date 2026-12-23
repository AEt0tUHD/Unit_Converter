import { NotFoundError, ValidationError } from "./errors.js";

export class CategoryManager {
    constructor() { this.items = new Map(); }

    add(id, { baseUnit }) {
        if (typeof id !== "string" || !id.trim() || typeof baseUnit !== "string" || !baseUnit.trim())
            throw new ValidationError("Category id and baseUnit must be non-empty strings.");
        if (this.items.has(id)) 
            throw new ValidationError(`Category "${id}" already exists.`);
        this.items.set(id, { id, baseUnit });
        return this.get(id);
    }
    get(id) {
        const item = this.items.get(id);
        if (!item) 
            throw new NotFoundError(`Category "${id}" does not exist.`);
        return { ...item };
    }
    has(id) { 
        return this.items.has(id); 
    }
    list() { 
        return [...this.items.values()].map(x => ({ ...x })); 
    }
    update(id, changes) {
        const item = this.get(id);
        if (changes.baseUnit !== undefined) {
            if (typeof changes.baseUnit !== "string" || !changes.baseUnit.trim())
                throw new ValidationError("baseUnit must be a non-empty string.");
            item.baseUnit = changes.baseUnit;
        }
        this.items.set(id, item);
        return this.get(id);
    }
    remove(id) {
        if (!this.items.delete(id)) throw new NotFoundError(`Category "${id}" does not exist.`);
    }
    clear() { 
        this.items.clear(); 
    }
}