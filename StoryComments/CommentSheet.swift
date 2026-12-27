import SwiftUI

struct CommentSheet: View {
    @Environment(Discussion.self) private var model
    @FocusState private var writing: Bool
    let close: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            header
            Divider()
            ScrollViewReader { reader in
                ScrollView {
                    LazyVStack(spacing: 0) {
                        ForEach(model.visible) { post in
                            comment(post).id(post.id)
                        }
                    }
                }
                .scrollDismissesKeyboard(.interactively)
                .onChange(of: model.visible.first?.id) { _, id in
                    if let id { withAnimation { reader.scrollTo(id, anchor: .top) } }
                }
            }
            Divider()
            composer
        }
        .background(Color(white: 0.095).ignoresSafeArea(edges: .bottom))
        .clipShape(UnevenRoundedRectangle(topLeadingRadius: 24, topTrailingRadius: 24))
    }

    private var header: some View {
        VStack(spacing: 0) {
            Capsule().fill(.secondary).frame(width: 38, height: 4).padding(.top, 8)
            HStack {
                Menu {
                    Button { model.newest = false } label: {
                        Label("Popular", systemImage: model.newest ? "flame" : "checkmark")
                    }
                    Button { model.newest = true } label: {
                        Label("Recent", systemImage: model.newest ? "checkmark" : "clock")
                    }
                } label: {
                    Image(systemName: model.newest ? "clock" : "line.3.horizontal.decrease")
                        .frame(width: 44, height: 44)
                }.accessibilityLabel("Sort comments")
                Spacer()
                Button(action: close) {
                    Image(systemName: "xmark.circle.fill").font(.title2)
                        .symbolRenderingMode(.hierarchical).frame(width: 44, height: 44)
                }.accessibilityLabel("Close comments")
            }
            .padding(.horizontal, 8)
            .overlay { Text("\(model.posts.count) Comments").font(.headline) }
        }.contentShape(Rectangle())
        .simultaneousGesture(DragGesture(minimumDistance: 12).onEnded { value in
            if value.translation.height > 45 { close() }
        })
    }

    private func comment(_ post: Comment) -> some View {
        HStack(alignment: .top, spacing: 11) {
            Portrait(key: post.avatar, size: 37)
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 6) {
                    Text(post.author).font(.subheadline.bold())
                    Text(post.age).foregroundStyle(.secondary).font(.caption)
                }
                Text(verbatim: post.text).font(.body).fixedSize(horizontal: false, vertical: true)
                if post.author != "You" {
                    Button("Reply") {
                        model.reply(to: post)
                        writing = true
                    }.font(.footnote.weight(.medium)).foregroundStyle(.secondary)
                        .padding(.vertical, 3).accessibilityLabel("Reply to \(post.author)")
                }
            }
            Spacer(minLength: 0)
            Button {
                model.toggleLike(post.id)
            } label: {
                VStack(spacing: 3) {
                    Image(systemName: post.liked ? "heart.fill" : "heart")
                        .symbolEffect(.bounce, value: post.liked)
                    Text("\(post.likes)").font(.caption)
                }.frame(width: 44, height: 44).contentShape(Rectangle())
                    .foregroundStyle(post.liked ? Color.pink : Color.secondary)
            }
            .accessibilityLabel(post.liked ? "Unlike comment by \(post.author)" : "Like comment by \(post.author)")
            .accessibilityValue("\(post.likes) likes")
        }.padding(.leading, 16).padding(.trailing, 6).padding(.vertical, 10)
    }

    private var composer: some View {
        @Bindable var discussion = model
        return HStack(spacing: 10) {
            Portrait(key: "alice", size: 36)
            HStack(spacing: 6) {
                TextField("Add a comment…", text: $discussion.draft)
                    .submitLabel(.send).focused($writing).onSubmit(send)
                Button(action: send) {
                    Image(systemName: "arrow.up.circle.fill")
                        .font(.system(size: 34))
                        .symbolRenderingMode(.palette)
                        .foregroundStyle(.white, model.trimmed.isEmpty ? Color.gray : Color.blue)
                }.disabled(model.trimmed.isEmpty).accessibilityLabel("Send comment")
            }
            .padding(.leading, 14).padding(.trailing, 5).frame(minHeight: 44)
            .background(.white.opacity(0.1), in: Capsule())
        }
        .padding(.horizontal, 14).padding(.vertical, 6)
        .background(Color(white: 0.13))
    }

    private func send() {
        if model.send() { writing = false }
    }
}
