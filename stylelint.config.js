/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard-scss"],
  plugins: ["stylelint-order"],
  rules: {
    // BEM: block, block__element, block--modifier, block__element--modifier (kebab-case parts).
    "selector-class-pattern": [
      "^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$",
      { message: (selector) => `Expected class "${selector}" to follow BEM (block__element--modifier)` }
    ],
    // Flat selectors: at most two compound selectors (e.g. `.chip__input:checked + .chip__text`).
    "selector-max-compound-selectors": 2,
    "max-nesting-depth": [2, { ignore: ["pseudo-classes"], ignoreAtRules: ["include", "media", "supports", "container"] }],
    "selector-max-id": 0,
    // Allow `$_private` module variables and an empty line between variables.
    "scss/dollar-variable-pattern": ["^_?[a-z][a-z0-9]*(-[a-z0-9]+)*$"],
    "scss/dollar-variable-empty-line-before": null,
    // Font family names keep their real case inside Sass variables.
    "value-keyword-case": ["lower", { ignoreKeywords: ["Roboto", "Arial"] }],
    "order/order": [
      "dollar-variables",
      "custom-properties",
      { type: "at-rule", name: "include", hasBlock: false },
      "declarations"
    ]
  },
  overrides: [
    {
      // Components and layout take colours and spacing from abstracts only.
      files: ["src/styles/components/**/*.scss", "src/styles/layout/**/*.scss"],
      rules: {
        "declaration-no-important": true,
        "color-no-hex": true,
        "color-named": "never",
        "declaration-property-unit-disallowed-list": {
          "/^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)/": ["px"]
        }
      }
    },
    {
      // !important is reserved for base/ (utilities, [hidden], reduced motion, print).
      files: ["src/styles/pages/**/*.scss"],
      rules: { "declaration-no-important": true }
    }
  ]
};
