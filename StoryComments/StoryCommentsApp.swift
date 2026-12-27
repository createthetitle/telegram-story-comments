import SwiftUI

@main
struct StoryCommentsApp: App {
    @State private var discussion = Discussion()
    var body: some Scene {
        WindowGroup {
            ChatsView()
                .environment(discussion)
                .preferredColorScheme(.dark)
        }
    }
}

extension View {
    @ViewBuilder func storyGlass() -> some View {
        if #available(iOS 26.0, *) {
            self.glassEffect(.regular.interactive(), in: Capsule())
        } else {
            self.background(.thinMaterial, in: Capsule())
        }
    }
}

enum Artwork {
    static let skyline = load("sanfrancisco")
    static func load(_ key: String) -> UIImage {
        let ext = key == "alice" ? "jpg" : "webp"
        guard let url = Bundle.main.url(forResource: key, withExtension: ext),
              let image = UIImage(contentsOfFile: url.path) else {
            assertionFailure("Missing image: \(key)")
            return UIImage()
        }
        return image
    }

    static let portraits: [String: UIImage] = {
        let positions: [String: (CGFloat, CGFloat, CGFloat)] = [
            "alice": (0.5, 0.66, 0.53), "max": (0.5, 0.324, 0.64),
            "leo": (0.43, 0.354, 0.84), "anna": (0.56, 0.5, 1),
            "june": (0.5, 0.424, 0.84)
        ]
        let keys = ["alice", "max", "leo", "anna", "june", "mia", "sam", "berry", "frog"]
        return Dictionary(uniqueKeysWithValues: keys.map { key -> (String, UIImage) in
            let image = load(key)
            guard let cg = image.cgImage else { return (key, image) }
            let w = CGFloat(cg.width), h = CGFloat(cg.height)
            let (x, y, ratio) = positions[key] ?? (0.5, 0.5, 1)
            let size = min(w, h) * ratio
            let bounds = CGRect(x: max(0, min(w - size, x * w - size / 2)),
                                y: max(0, min(h - size, y * h - size / 2)),
                                width: size, height: size)
            guard let crop = cg.cropping(to: bounds) else { return (key, image) }
            return (key, UIImage(cgImage: crop))
        })
    }()
}

struct Portrait: View {
    let key: String
    let size: CGFloat
    var rings = false

    var body: some View {
        Group {
            if key == "wander" {
                LinearGradient(colors: [.orange, .red], startPoint: .top, endPoint: .bottom)
                    .overlay {
                        Image(systemName: "mountain.2.fill").font(.system(size: size * 0.48))
                            .foregroundStyle(.white)
                    }
            } else if let image = Artwork.portraits[key] {
                Image(uiImage: image).resizable().scaledToFill()
            } else {
                Circle().fill(.gray)
            }
        }
        .frame(width: size, height: size).clipShape(Circle())
        .overlay {
            if rings && ["mia", "leo", "max", "anna", "wander"].contains(key) {
                let segments = ["mia", "leo"].contains(key) ? 3 : 1
                ForEach(0..<segments, id: \.self) { i in
                    Circle()
                        .trim(from: CGFloat(i) / CGFloat(segments),
                              to: CGFloat(i + 1) / CGFloat(segments) - (segments > 1 ? 0.025 : 0))
                        .stroke(LinearGradient(colors: [.mint, .cyan, .blue],
                                               startPoint: .top, endPoint: .bottom), lineWidth: 2.2)
                        .padding(-3)
                }
            }
        }
        .accessibilityHidden(true)
    }
}
