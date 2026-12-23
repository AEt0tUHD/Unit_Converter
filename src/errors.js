export class UnitConverterError extends Error {
	constructor(message, code = 'UNIT_CONVERTER_ERROR') {
		super(message);
		this.name = 'UnitConverterError';
		this.code = code;
	}
}
export class ValidationError extends UnitConverterError {
	constructor(message) {
		super(message, 'VALIDATION_ERROR');
		this.name = 'ValidationError';
	}
}
export class NotFoundError extends UnitConverterError {
	constructor(message) {
		super(message, 'NOT_FOUND');
		this.name = 'NotFoundError';
	}
}
export class ConversionError extends UnitConverterError {
	constructor(message) {
		super(message, 'CONVERSION_ERROR');
		this.name = 'ConversionError';
	}
}
