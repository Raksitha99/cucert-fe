// @ts-check
const eslint = require('@eslint/js')
const tseslint = require('typescript-eslint')
const angular = require('angular-eslint')
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended')

module.exports = tseslint.config(
    {
        files: ['**/*.ts'],
        extends: [
            eslint.configs.recommended,
            ...angular.configs.tsRecommended,
            ...tseslint.configs.recommendedTypeChecked,
            eslintPluginPrettierRecommended,
        ],
        processor: angular.processInlineTemplates,
        rules: {
            '@angular-eslint/directive-selector': [
                'error',
                {
                    type: 'attribute',
                    prefix: 'app',
                    style: 'camelCase',
                },
            ],
            '@angular-eslint/component-selector': [
                'error',
                {
                    type: 'element',
                    prefix: 'app',
                    style: 'kebab-case',
                },
            ],
            '@typescript-eslint/no-empty-function': [
                'error',
                {
                    allow: ['arrowFunctions', 'overrideMethods'],
                },
            ],
            'no-unused-vars': 'off', // close this to activate below
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    args: 'all',
                    vars: 'all',
                    argsIgnorePattern: '^_',
                    caughtErrors: 'all',
                    caughtErrorsIgnorePattern: '^_',
                    destructuredArrayIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    ignoreRestSiblings: true,
                },
            ],
            '@typescript-eslint/no-explicit-any': 'error',
            'no-fallthrough': 'error',
            '@typescript-eslint/no-non-null-assertion': 'error',
            '@typescript-eslint/no-floating-promises': 'error',
            '@typescript-eslint/no-unsafe-assignment': 'off',
            '@typescript-eslint/no-unsafe-member-access': 'off',
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-return': 'off',
            '@typescript-eslint/no-unsafe-argument': 'off',
            '@typescript-eslint/unbound-method': 'off',
            'prettier/prettier': 'error',
            'no-restricted-imports': [
                'error',
                {
                    paths: [
                        {
                            name: '@angular/material/snack-bar',
                            message: 'Please use CertSnackBarService instead of direct MatSnackBar usage.',
                        },
                    ],
                },
            ],
        },
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                project: ['./tsconfig.app.json'],
                tsconfigRootDir: __dirname,
            },
            globals: {
                console: true,
                window: true,
                document: true,
                alert: true,
                confirm: true,
                localStorage: true,
                sessionStorage: true,
                fetch: true,
                // Testing globals
                describe: true,
                beforeEach: true,
                it: true,
                expect: true,
                jasmine: true,
                spyOn: true,
                pending: true,
                fail: true,
                afterEach: true,
                afterAll: true,
                beforeAll: true,
            },
        },
        ignores: ['node_modules', 'dist', 'coverage', './src/graphql/graphql.service.ts', '**/*.spec.ts'],
    },
    {
        files: ['**/*.html'],
        extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
        rules: {},
        ignores: ['node_modules', 'dist', 'coverage'],
    }
)
