/* eslint-disable @typescript-eslint/no-empty-object-type -- these type tests intentionally use the `{}` identity type, matching type-fest. */
import {assert} from '@augment-vir/assert';
import {describe, it} from '@augment-vir/test';
import {type RequireAllOrNone} from './require-all-or-none.js';

type AllOrNothing = RequireAllOrNone<Record<'foo' | 'bar' | 'baz', true>>;
type BarAndBazOrNeither = RequireAllOrNone<{foo: true; bar?: true; baz?: true}, 'bar' | 'baz'>;

describe('RequireAllOrNone', () => {
    it('allows all or none of all keys', () => {
        assert.tsType<{}>().matches<AllOrNothing>();
        assert.tsType<{foo: true; bar: true; baz: true}>().matches<AllOrNothing>();
    });

    it('rejects a partial set of all keys', () => {
        assert.tsType<{foo: true}>().notMatches<AllOrNothing>();
        assert.tsType<{bar: true}>().notMatches<AllOrNothing>();
        assert.tsType<{foo: true; bar: true}>().notMatches<AllOrNothing>();
        assert.tsType<{bar: true; baz: true}>().notMatches<AllOrNothing>();
    });

    it('keeps non-listed keys as is', () => {
        assert.tsType<{foo: true}>().matches<BarAndBazOrNeither>();
        assert.tsType<{foo: true; bar: true; baz: true}>().matches<BarAndBazOrNeither>();
    });

    it('rejects missing required keys or a partial set of listed keys', () => {
        assert.tsType<{}>().notMatches<BarAndBazOrNeither>();
        assert.tsType<{bar: true; baz: true}>().notMatches<BarAndBazOrNeither>();
        assert.tsType<{foo: true; bar: true}>().notMatches<BarAndBazOrNeither>();
        assert.tsType<{foo: true; baz: true}>().notMatches<BarAndBazOrNeither>();
    });

    it('produces the expected union', () => {
        type Actual = RequireAllOrNone<{a?: number; b?: string; c: boolean}, 'a' | 'b'>;
        type Expected = ({a: number; b: string} | {a?: never; b?: never}) & {c: boolean};
        assert.tsType<Actual>().matches<Expected>();
        assert.tsType<Expected>().matches<Actual>();
    });

    it('leaves the object unchanged when the key set is empty', () => {
        assert
            .tsType<RequireAllOrNone<{a?: string; b: number}, never>>()
            .matches<{a?: string; b: number}>();
        assert
            .tsType<{a?: string; b: number}>()
            .matches<RequireAllOrNone<{a?: string; b: number}, never>>();
    });
});
