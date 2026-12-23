import test from 'node:test';
import assert from 'node:assert/strict';
import {
	UnitConverter,
	ValidationError,
	ConversionError,
} from '../src/index.js';

test('converts default length and time units', () => {
	const c = new UnitConverter();
	assert.equal(c.convert(2, 'km', 'm'), 2000);
	assert.equal(c.convert(2, 'hour', 'minute'), 120);
});
test('converts temperatures with offset rules', () => {
	const c = new UnitConverter();
	assert.equal(c.convert(32, 'F', 'C'), 0);
	assert.equal(c.convert(273.15, 'K', 'C'), 0);
});
test('supports custom categories and units', () => {
	const c = new UnitConverter({ defaults: false });
	c.addCategory('currency', { baseUnit: 'coin' });
	c.addUnit('coin', { category: 'currency', factor: 1 });
	c.addUnit('gold', { category: 'currency', factor: 10 });
	c.addUnit('diamond', { category: 'currency', factor: 100 });
	assert.equal(c.convert(5, 'diamond', 'coin'), 500);
});
test('rejects cross-category conversion', () => {
	const c = new UnitConverter();
	assert.throws(() => c.convert(1, 'meter', 'kilogram'), ConversionError);
});
test('rejects invalid factors and base unit removal', () => {
	const c = new UnitConverter({ defaults: false });
	c.addCategory('length', { baseUnit: 'meter' });
	assert.throws(
		() => c.addUnit('bad', { category: 'length', factor: 0 }),
		ValidationError,
	);
	c.addUnit('meter', { category: 'length', factor: 1 });
	assert.throws(() => c.removeUnit('meter'), ValidationError);
});
test('supports precision', () => {
	const c = new UnitConverter();
	assert.equal(
		c.convert(1.23456, 'meter', 'centimeter', { precision: 1 }),
		123.5,
	);
});
