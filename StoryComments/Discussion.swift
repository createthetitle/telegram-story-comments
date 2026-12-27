import Foundation
import Observation

struct Comment: Identifiable {
    let id = UUID()
    let author: String
    let text: String
    let age: String
    let baseLikes: Int
    var liked = false
    var likes: Int { baseLikes + (liked ? 1 : 0) }
    var avatar: String {
        switch author {
        case "You": return "alice"
        case "Kate": return "berry"
        case "Pepe": return "frog"
        default: return author.lowercased()
        }
    }

    init(_ author: String, _ text: String, _ age: String, _ likes: Int) {
        self.author = author
        self.text = text
        self.age = age
        self.baseLikes = likes
    }
}

@Observable final class Discussion {
    // Store posts in chronological order. Rank ties by recency.
    private(set) var posts = [
        Comment("Anna", "Those houses look so cozy", "18m", 86),
        Comment("Max", "Love that blue glow", "14m", 64),
        Comment("Mia", "Which city is this?", "12m", 42),
        Comment("Leo", "I miss this view", "9m", 29),
        Comment("June", "Like a still from a movie", "8m", 17),
        Comment("Pepe", "Imagine living right there", "6m", 12),
        Comment("Sam", "Did you take this on your phone?", "4m", 7),
        Comment("Kate", "Adding this to my list", "2m", 5)
    ]
    var storyLiked = false
    var draft = ""
    var newest = false
    var popular: [Comment] { posts.reversed().sorted { $0.likes > $1.likes } }
    var visible: [Comment] { newest ? Array(posts.reversed()) : popular }
    var preview: [Comment] {
        let top = popular
        if let mine = posts.last, mine.author == "You" {
            return [mine] + Array(top.filter { $0.id != mine.id }.prefix(2))
        }
        return Array(top.prefix(3))
    }
    var trimmed: String { draft.trimmingCharacters(in: .whitespacesAndNewlines) }

    func toggleLike(_ id: UUID) {
        guard let i = posts.firstIndex(where: { $0.id == id }) else { return }
        posts[i].liked.toggle()
    }

    func reply(to post: Comment) {
        let mention = "@\(post.author) "
        if !draft.hasPrefix(mention) { draft = mention + draft }
    }

    @discardableResult
    func send() -> Bool {
        guard !trimmed.isEmpty else { return false }
        posts.append(Comment("You", trimmed, "now", 0))
        draft = ""
        newest = true
        return true
    }
}
