import XCTest
import SwiftTreeSitter
import TreeSitterGosumOrchard

final class TreeSitterGosumOrchardTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_gosum_orchard())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading go.sum grammar")
    }
}
