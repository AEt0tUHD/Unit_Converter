import { CategoryManager } from './CategoryManager.js';
import { UnitManager } from './UnitManager.js';
import { ConversionEngine } from './ConversionEngine.js';
import { ConfigurationManager } from './ConfigurationManager.js';
import { ValidationError } from './errors.js';

export class UnitConverter {
	constructor({ defaults = true } = {}) {
		this.rules = new Map();
		this.categories = new CategoryManager();
		this.units = new UnitManager(this.categories, this.rules);
		this.engine = new ConversionEngine(this.categories, this.units, this.rules);
		this.config = new ConfigurationManager(this);
		if (defaults) this.loadDefaults();
	}
	addCategory(id, options) {
		this.categories.add(id, options);
		return this;
	}
	getCategory(id) {
		return this.categories.get(id);
	}
	getCategories() {
		return this.categories.list();
	}
	updateCategory(id, changes) {
		const old = this.getCategory(id);
		if (changes.baseUnit && changes.baseUnit !== old.baseUnit)
			throw new ValidationError(
				'Changing a base unit is not supported; create a new category.',
			);
		this.categories.update(id, changes);
		return this;
	}
	removeCategory(id) {
		this.getCategory(id);
		this.units.removeCategoryUnits(id);
		this.categories.remove(id);
		return this;
	}
	addUnit(id, options) {
		this.units.add(id, options);
		return this;
	}
	getUnit(id) {
		return this.units.get(id);
	}
	getUnits(category) {
		if (category && !this.categories.has(category))
			throw new ValidationError(`Unknown category "${category}".`);
		return this.units.list(category);
	}
	updateUnit(id, changes) {
		this.units.update(id, changes);
		return this;
	}
	removeUnit(id) {
		this.units.remove(id);
		return this;
	}
	registerConversionRule(id, functions) {
		if (!id || typeof id !== 'string')
			throw new ValidationError('Rule id is required.');
		if (this.rules.has(id))
			throw new ValidationError(`Rule "${id}" already exists.`);
		if (
			typeof functions?.toBase !== 'function' ||
			typeof functions?.fromBase !== 'function'
		)
			throw new ValidationError('toBase and fromBase must be functions.');
		this.rules.set(id, functions);
		return this;
	}
	convert(value, from, to, options) {
		return this.engine.convert(value, from, to, options);
	}
	export() {
		return this.config.export();
	}
	static import(data, { rules = {} } = {}) {
		const converter = new UnitConverter({ defaults: false });
		for (const [id, rule] of Object.entries(rules))
			converter.registerConversionRule(id, rule);
		converter.config.import(data);
		return converter;
	}
	loadDefaults() {
		const presets = [
			[
				'length',
				'meter',
				[
					['meter', 1, ['m']],
					['kilometer', 1000, ['km']],
					['centimeter', 0.01, ['cm']],
					['millimeter', 0.001, ['mm']],
				],
			],
			[
				'mass',
				'kilogram',
				[
					['kilogram', 1, ['kg']],
					['gram', 0.001, ['g']],
					['tonne', 1000, ['t']],
				],
			],
			[
				'time',
				'second',
				[
					['second', 1, ['s']],
					['millisecond', 0.001, ['ms']],
					['minute', 60, ['min']],
					['hour', 3600, ['h']],
					['day', 86400, ['d']],
				],
			],
			[
				'volume',
				'liter',
				[
					['liter', 1, ['l']],
					['milliliter', 0.001, ['ml']],
					['cubicMeter', 1000, ['m3']],
				],
			],
			[
				'area',
				'squareMeter',
				[
					['squareMeter', 1, ['m2']],
					['squareCentimeter', 0.0001, ['cm2']],
					['hectare', 10000, ['ha']],
				],
			],
		];
		for (const [category, baseUnit, units] of presets) {
			this.addCategory(category, { baseUnit });
			for (const [id, factor, aliases] of units)
				this.addUnit(id, { category, factor, aliases });
		}
		this.addCategory('temperature', { baseUnit: 'celsius' });
		this.addUnit('celsius', {
			category: 'temperature',
			factor: 1,
			aliases: ['C'],
		});
		this.registerConversionRule('fahrenheit', {
			toBase: (v) => ((v - 32) * 5) / 9,
			fromBase: (v) => (v * 9) / 5 + 32,
		});
		this.addUnit('fahrenheit', {
			category: 'temperature',
			ruleId: 'fahrenheit',
			aliases: ['F'],
		});
		this.addUnit('kelvin', {
			category: 'temperature',
			toBase: (v) => v - 273.15,
			fromBase: (v) => v + 273.15,
			aliases: ['K'],
		});
		return this;
	}
}
