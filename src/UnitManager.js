import { NotFoundError, ValidationError } from "./errors.js";

export class UnitManager {
    constructor(categories, rules) {
        this.categories = categories; this.rules = rules;
        this.items = new Map(); this.aliases = new Map();
    }
    add(id, options = {}) {
        if (typeof id !== "string" || !id.trim()) 
            throw new ValidationError("Unit id is required.");
        if (this.items.has(id) || this.aliases.has(id)) 
            throw new ValidationError(`Unit "${id}" already exists.`);
        
        const { category, factor, ruleId, toBase, fromBase } = options;
        if (!this.categories.has(category)) 
            throw new NotFoundError(`Category "${category}" does not exist.`);
        
        const aliases = options.aliases ?? [];
        if (!Array.isArray(aliases) || aliases.some(a => typeof a !== "string" || !a.trim()))
            throw new ValidationError("aliases must be an array of non-empty strings.");
        
        const hasFunctions = toBase !== undefined || fromBase !== undefined;
        if (ruleId && hasFunctions) 
            throw new ValidationError("Use ruleId or inline functions, not both.");
        
        let unit;
        if (ruleId) {
            
            if (!this.rules.has(ruleId)) 
                throw new NotFoundError(`Rule "${ruleId}" is not registered.`);
            unit = { id, category, ruleId, aliases: [...new Set(aliases)] };

        } else if (hasFunctions) {

            if (typeof toBase !== "function" || typeof fromBase !== "function")
                throw new ValidationError("Both toBase and fromBase must be functions.");
            unit = { id, category, toBase, fromBase, aliases: [...new Set(aliases)] };

        } else {
            
            if (typeof factor !== "number" || !Number.isFinite(factor) || factor <= 0)
                throw new ValidationError("factor must be a finite number greater than zero.");
            unit = { id, category, factor, aliases: [...new Set(aliases)] };
        }

        const base = this.categories.get(category).baseUnit;
        if (id === base && (unit.factor !== 1 || ruleId || hasFunctions))
            throw new ValidationError("The base unit must have factor 1.");
        for (const alias of unit.aliases) {
            if (alias === id || this.items.has(alias) || this.aliases.has(alias))
                throw new ValidationError(`Alias "${alias}" is already in use.`);
        }

        this.items.set(id, unit);
        for (const alias of unit.aliases) 
            this.aliases.set(alias, id);
        return this.get(id);
    }
    resolve(id) {
        const realId = this.aliases.get(id) ?? id;
        if (!this.items.has(realId)) 
            throw new NotFoundError(`Unit "${id}" does not exist.`);
        return realId;
    }
    get(id) {
        const unit = this.items.get(this.resolve(id));
        const result = { id: unit.id, category: unit.category, aliases: [...unit.aliases] };
        if (unit.factor !== undefined) 
            result.factor = unit.factor;
        if (unit.ruleId) 
            result.ruleId = unit.ruleId;
        if (unit.toBase) 
            result.customConversion = true;
        return result;
    }
    internal(id) { 
        return this.items.get(this.resolve(id)); 
    }
    has(id) { try { 
        this.resolve(id); return true; } catch { return false; } 
    }
    list(category) { 
        return [...this.items.values()].filter(u => !category || u.category === category).map(u => this.get(u.id)); 
    }
    update(id, changes) {
        const realId = this.resolve(id), old = this.items.get(realId);
        const next = { ...old, ...changes, id: realId, aliases: changes.aliases ?? old.aliases };
        for (const alias of old.aliases) this.aliases.delete(alias);
        this.items.delete(realId);
        try { return this.add(realId, next); }
        catch (error) {
            this.items.set(realId, old);
            for (const alias of old.aliases) this.aliases.set(alias, realId);
            throw error;
        }
    }
    remove(id) {
        const realId = this.resolve(id), unit = this.items.get(realId);
        if (this.categories.get(unit.category).baseUnit === realId)
            throw new ValidationError("Cannot remove a category base unit.");
        this.items.delete(realId);
        for (const alias of unit.aliases) 
            this.aliases.delete(alias);
    }
    removeCategoryUnits(category) {
        for (const [id, unit] of this.items) if (unit.category === category) {
            this.items.delete(id);
            for (const alias of unit.aliases) 
                this.aliases.delete(alias);
        }
    }
    clear() { 
        this.items.clear(); this.aliases.clear(); 
    }
}