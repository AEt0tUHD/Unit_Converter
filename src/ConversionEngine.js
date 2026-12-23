import { ConversionError, ValidationError } from './errors.js';

export class ConversionEngine {
	constructor(categories, units, rules) {
		this.categories = categories;
		this.units = units;
		this.rules = rules;
	}
	convert(value, from, to, { precision } = {}) {
		if (typeof value !== 'number' || !Number.isFinite(value))
			throw new ValidationError('Conversion value must be a finite number.');
		const source = this.units.internal(from),
			target = this.units.internal(to);
		if (source.category !== target.category)
			throw new ConversionError(
				`Cannot convert between categories "${source.category}" and "${target.category}".`,
			);
		const baseId = this.categories.get(source.category).baseUnit;
		if (!this.units.has(baseId))
			throw new ConversionError(`Base unit "${baseId}" is missing.`);
		const baseValue = this.toBase(value, source, baseId);
		let result = this.fromBase(baseValue, target, baseId);
		if (!Number.isFinite(result))
			throw new ConversionError('Conversion returned a non-finite result.');
		if (precision !== undefined) {
			if (!Number.isInteger(precision) || precision < 0 || precision > 100)
				throw new ValidationError(
					'precision must be an integer from 0 to 100.',
				);
			result = Number(result.toFixed(precision));
		}
		return result;
	}
	toBase(value, unit, baseId) {
		if (unit.id === baseId) return value;
		if (unit.factor !== undefined) return value * unit.factor;
		const rule = unit.ruleId ? this.rules.get(unit.ruleId) : unit;
		try {
			return rule.toBase(value);
		} catch (e) {
			throw new ConversionError(
				`toBase conversion failed for "${unit.id}": ${e.message}`,
			);
		}
	}
	fromBase(value, unit, baseId) {
		if (unit.id === baseId) return value;
		if (unit.factor !== undefined) return value / unit.factor;
		const rule = unit.ruleId ? this.rules.get(unit.ruleId) : unit;
		try {
			return rule.fromBase(value);
		} catch (e) {
			throw new ConversionError(
				`fromBase conversion failed for "${unit.id}": ${e.message}`,
			);
		}
	}
}
