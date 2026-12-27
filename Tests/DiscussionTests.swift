import Foundation

@main
struct DiscussionTests {
    static func main() {
        let discussion = Discussion()
        precondition(discussion.visible.count == 8)
        precondition(discussion.preview.map(\.author) == ["Anna", "Max", "Mia"])
        let mia = discussion.preview[2]
        discussion.toggleLike(mia.id)
        precondition(discussion.preview[2].likes == 43)
        discussion.toggleLike(mia.id)
        precondition(discussion.preview[2].likes == 42)

        discussion.draft = "  \n"
        precondition(!discussion.send())
        discussion.draft = ""
        discussion.reply(to: mia)
        discussion.draft += "San Francisco!"
        precondition(discussion.send())
        precondition(discussion.draft.isEmpty && discussion.newest)
        precondition(discussion.visible.first?.text == "@Mia San Francisco!")
        precondition(discussion.preview.first?.id == discussion.visible.first?.id)
        precondition(discussion.visible.count == 9)
        discussion.newest = false
        precondition(discussion.visible.first?.author == "Anna")
        print("Discussion tests passed")
    }
}
