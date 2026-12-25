/**
 * @file gosum grammar for tree-sitter
 * @author Amaan Qureshi <amaanq12@gmail.com>
 * @license MIT
 * @see {@link https://go.dev/ref/mod#go-sum-files|official syntax spec}
 */

/* eslint-disable arrow-parens */
/* eslint-disable camelcase */
/* eslint-disable-next-line spaced-comment */
/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "gosum",

  rules: {
    checksum_database: ($) => repeat($.checksum),

    checksum: ($) =>
      seq(
        field("path", $.module_path),
        field("version", $.version),
        optional(seq("/", field("go_mod", $.go_mod))),
        field("checksum", $.checksum_value),
      ),

    go_mod: ($) => "go.mod",

    module_path: (_) => /[a-zA-Z0-9\-_\.\/~+]+/,
    version: ($) =>
      seq(
        alias(
          seq("v", field("major", $.number), ".", field("minor", $.number), ".", field("patch", $.number)),
          $.module_version,
        ),
        optional(
          seq(
            "-",
            field(
              "pre_release",
              choice(
                // A pseudo-version of an untagged commit: YYYYMMDDHHMMSS-hash.
                seq($.number_with_decimal, optional(seq("-", field("build", $.hex_number)))),
                // A tagged pre-release, and pseudo-versions based on one.
                $.pre_release_identifier,
              ),
            ),
          ),
        ),
        optional("+incompatible"),
      ),

    checksum_value: ($) => seq($.hash_version, ":", $.hash),

    // currently only h1 is supported
    hash_version: (_) => "h1",

    hash: (_) => /[a-zA-Z0-9+/]+={0,2}/,

    // Dot-separated identifiers. A bare `timestamp-hash` is left to the pseudo-version rule above: a
    // numeric start needs a later letter-led identifier, a dot after the hyphen or a non-hex character there. ~keep
    pre_release_identifier: (_) =>
      token(
        choice(
          /[0-9]*[A-Za-z][0-9A-Za-z-]*(\.[0-9A-Za-z-]+)*/,
          /[0-9]+(\.[0-9]+)*\.[0-9]*[A-Za-z][0-9A-Za-z-]*(\.[0-9A-Za-z-]+)*/,
          /[0-9]+(\.[0-9]+)*-[0-9A-Za-z-]*(\.[0-9A-Za-z-]+)+/,
          /[0-9]+(\.[0-9]+)*-[0-9A-Za-z-]*[G-Zg-z-][0-9A-Za-z-]*/,
        ),
      ),

    number: (_) => /\d+/,
    number_with_decimal: (_) => /[\d\.]+/,
    hex_number: (_) => /[0-9a-fA-F]+/,
  },
});
