import { ValidationError } from "./errors.js";

export class ConfigurationManager {
    constructor(converter) { this.converter = converter; }
    export() {
        const units = this.converter.getUnits().map(unit => {
            if (unit.customConversion && !unit.ruleId)
                throw new ValidationError(`Unit "${unit.id}" uses inline functions; register a named rule before export.`);
            return { id: unit.id, category: unit.category, aliases: unit.aliases,
                ...(unit.factor !== undefined ? { factor: unit.factor } : {}),
                ...(unit.ruleId ? { ruleId: unit.ruleId } : {}) };
        });
        return { formatVersion: 1, categories: this.converter.getCategories(), units };
    }
    import(data) {
        if (!data || data.formatVersion !== 1 || !Array.isArray(data.categories) || !Array.isArray(data.units))
            throw new ValidationError("Invalid configuration format.");
        try {
            for (const category of data.categories)
                this.converter.addCategory(category.id, { baseUnit: category.baseUnit });
            for (const unit of data.units)
                this.converter.addUnit(unit.id, unit);
        } catch (error) {
            this.converter.units.clear(); this.converter.categories.clear();
            throw error;
        }
        return this.converter;
    }
}