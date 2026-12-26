export class Long {
	low: number
	high: number
	unsigned: boolean

	constructor(low: number, high?: number, unsigned?: boolean)

	toBigInt?(): bigint
	toNumber(): number
	toInt(): number
	toString(radix?: number): string
	isZero(): boolean
	isNegative(): boolean
	equals(other: number | string | Long): boolean
	eq(other: number | string | Long): boolean
	getHighBits(): number
	getHighBitsUnsigned(): number
	getLowBits(): number
	getLowBitsUnsigned(): number
	toSigned(): Long
	toUnsigned(): Long

	static fromBits(lowBits: number, highBits: number, unsigned?: boolean): Long
	static fromBigInt(value: bigint, unsigned?: boolean): Long
	static fromNumber(value: number, unsigned?: boolean): Long
	static fromString(str: string, unsigned?: boolean | number, radix?: number): Long
	static fromValue(
		val: number | string | bigint | { low: number; high: number; unsigned?: boolean },
		unsigned?: boolean
	): Long
	static isLong(obj: unknown): obj is Long
}

export const ZERO: Long
export const UZERO: Long
export const MASK64: bigint
export default Long
