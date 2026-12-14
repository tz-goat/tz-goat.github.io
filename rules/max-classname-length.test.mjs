import { RuleTester } from "eslint";
import maxClassnameLength from "./max-classname-length.mjs";

RuleTester.setDefaultConfig({
  languageOptions: {
    parserOptions: {
      ecmaVersion: "latest",
      ecmaFeatures: { jsx: true },
    },
  },
});

const ruleTester = new RuleTester();

const tight = [{ maxUtilityCount: 3, maxCharLength: 20 }];

ruleTester.run("max-classname-length", maxClassnameLength, {
  valid: [
    {
      code: '<div className="foo bar" />',
      options: tight,
    },
    {
      code: "<div className={`a ${flag} b`} />",
      options: tight,
    },
    {
      code: "<div className={`static only`} />",
      options: tight,
    },
  ],
  invalid: [
    {
      code: '<div className="a b c d" />',
      options: tight,
      errors: [
        {
          messageId: "tooManyUtilities",
          data: { count: 4, max: 3 },
        },
      ],
    },
    {
      code: '<div className="abcdefghijklmnopqrstu" />',
      options: tight,
      errors: [
        {
          messageId: "tooLongString",
          data: { length: 21, max: 20 },
        },
      ],
    },
  ],
});

console.log("max-classname-length RuleTester cases passed");
