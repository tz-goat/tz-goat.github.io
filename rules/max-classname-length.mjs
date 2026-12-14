// rules/eslint-rules/max-classname-length.mjs

/**
 * @fileoverview 限制 JSX 中 className 的复杂度，避免超长字符串难读
 * @author dateng
 */
const rules = {
  meta: {
    type: "suggestion",

    docs: {
      description: "限制 className 长度或 utility 数量，避免无边界增长",
      recommended: true,
    },

    fixable: null, // 第一版不做自动修复，先给提示

    schema: [
      // 允许用户配置阈值，类似 Stylelint 的 validateOptions
      {
        type: "object",
        properties: {
          maxUtilityCount: { type: "integer", minimum: 1 },
          maxCharLength: { type: "integer", minimum: 1 },
        },
        additionalProperties: false,
      },
    ],

    // 统一错误信息，对应 Stylelint 的 ruleMessages
    messages: {
      tooManyUtilities:
        "className 包含 {{count}} 个 utility（阈值 {{max}}）。建议提取常量、按状态分组或封装组件。",
      tooLongString:
        "className 字符串长度 {{length}}（阈值 {{max}}）。建议拆分以提升可读性。",
    },
  },

  create(context) {
    // 读取用户配置，没配就给默认值（对应 Stylelint 的 primary options）
    const options = context.options[0] || {};
    const maxUtilityCount = options.maxUtilityCount ?? 12;
    const maxCharLength = options.maxCharLength ?? 160;

    /**
     * 从一个 className 字符串中拆分 utility
     * 边界：只按空格拆，不处理 tailwind 任意值里的空格（first 版本保守策略）
     */
    const splitUtilities = (raw) =>
      raw
        .split(/\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

    /**
     * 对一个"字符串字面量"节点做检查并上报
     */
    const checkStringValue = (stringNode, rawValue) => {
      const utilities = splitUtilities(rawValue);

      if (utilities.length > maxUtilityCount) {
        context.report({
          node: stringNode,
          messageId: "tooManyUtilities",
          data: { count: utilities.length, max: maxUtilityCount },
        });
        return; // 同一段 className 只报一次，避免噪音
      }

      if (rawValue.length > maxCharLength) {
        context.report({
          node: stringNode,
          messageId: "tooLongString",
          data: { length: rawValue.length, max: maxCharLength },
        });
      }
    };

    // ================ AST Visitor：对应 Stylelint 的 walkDecls ================

    return {
      /**
       * 捕获 <div className="foo bar" /> 里的 Literal
       * 场景 1：JSXAttribute 名字是 className，值是字符串字面量
       */
      JSXAttribute(node) {
        if (node.name?.name !== "className") {
          return;
        }

        const valueNode = node.value;

        // case A: className="a b c"
        if (
          valueNode?.type === "Literal" &&
          typeof valueNode.value === "string"
        ) {
          checkStringValue(valueNode, valueNode.value);
          return;
        }

        // case B: className={`a ${x} b c`}   —— 只检查其中的静态 TemplateLiteral
        if (valueNode?.type === "JSXExpressionContainer") {
          const expr = valueNode.expression;

          if (
            expr.type === "TemplateLiteral" &&
            expr.expressions.length === 0
          ) {
            const raw = expr.quasis[0]?.value?.raw ?? "";
            checkStringValue(expr.quasis[0], raw);
          }
        }
      },
    };
  },
};
export default rules;
