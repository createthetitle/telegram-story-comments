import SwiftUI

private struct Chat: Identifiable {
    let id: String
    let name: String
    let line: String
    let time: String
    var read = false
    var unread = 0
    var pinned = false
    var online = false
}

struct ChatsView: View {
    @Namespace private var transition
    @State private var showingStory = false
    private let people = [
        Chat(id: "max", name: "Max", line: "That skyline was unreal", time: "9:41", pinned: true, online: true),
        Chat(id: "leo", name: "Leo", line: "I’ll meet you at the station", time: "9:39", read: true, pinned: true),
        Chat(id: "anna", name: "Anna", line: "Can you send me the photos?", time: "9:38", unread: 2, online: true),
        Chat(id: "mia", name: "Mia", line: "We just landed!", time: "9:33", read: true),
        Chat(id: "june", name: "June", line: "The lights just came on", time: "9:26", unread: 2),
        Chat(id: "sam", name: "Sam", line: "I saved you a seat", time: "9:17", read: true),
        Chat(id: "berry", name: "Kate", line: "Coffee before the flight?", time: "8:56", unread: 1),
        Chat(id: "frog", name: "Pepe", line: "See you tomorrow", time: "8:41", unread: 1)
    ]

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                HStack {
                    Text("Edit").padding(.horizontal, 14).frame(height: 40).storyGlass()
                    Spacer()
                    HStack(spacing: 18) {
                        Image(systemName: "plus.circle")
                        Image(systemName: "square.and.pencil")
                    }.font(.title3).padding(.horizontal, 14).frame(height: 40).storyGlass()
                }
                .overlay { Text("Chats").font(.headline) }
                .padding(.horizontal, 14).padding(.vertical, 5)

                ScrollView {
                    VStack(spacing: 10) {
                        tray
                        Label("Search", systemImage: "magnifyingglass").foregroundStyle(.secondary)
                            .frame(maxWidth: .infinity, minHeight: 40)
                            .background(.white.opacity(0.08), in: Capsule()).padding(.horizontal, 12)
                        folders
                        VStack(spacing: 0) {
                            ForEach(people) { chat in row(chat) }
                        }
                    }
                }
                .safeAreaInset(edge: .bottom) { dock }
            }
            .background(Color(white: 0.09).ignoresSafeArea())
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(isPresented: $showingStory) {
                StoryView()
                    .toolbar(.hidden, for: .navigationBar)
                    .navigationTransition(.zoom(sourceID: "wander", in: transition))
            }
        }
        .buttonStyle(.plain)
    }

    private var tray: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 19) {
                VStack(spacing: 9) {
                    Portrait(key: "alice", size: 58).overlay(alignment: .bottomTrailing) {
                        Image(systemName: "plus.circle.fill").symbolRenderingMode(.palette)
                            .foregroundStyle(.white, .blue).font(.title3)
                    }
                    Text("My Story").foregroundStyle(.secondary)
                }
                Button { showingStory = true } label: {
                    VStack(spacing: 9) {
                        Portrait(key: "wander", size: 58, rings: true)
                            .matchedTransitionSource(id: "wander", in: transition)
                        Text("Wander")
                    }
                }.accessibilityLabel("Open Wander’s story")
                ForEach(["Mia", "Leo", "Anna", "Max"], id: \.self) { name in
                    VStack(spacing: 9) {
                        Portrait(key: name.lowercased(), size: 58, rings: true)
                        Text(name)
                    }
                }
            }.font(.footnote).padding(.horizontal, 14).padding(.vertical, 7)
        }
    }

    private var folders: some View {
        HStack(spacing: 6) {
            Text("All").padding(.horizontal, 14).frame(height: 34)
                .background(.white.opacity(0.15), in: Capsule())
            ForEach(["Friends", "Family", "Work", "Travel"], id: \.self) { name in
                Spacer(minLength: 0)
                HStack(spacing: 3) {
                    Text(name)
                    if name == "Friends" || name == "Family" {
                        Text(name == "Friends" ? "4" : "2").font(.caption2.bold())
                            .frame(width: 17, height: 17)
                            .background(name == "Friends" ? Color.gray : Color.blue, in: Circle())
                    }
                }
            }
        }
        .font(.system(size: 14, weight: .medium)).lineLimit(1).minimumScaleFactor(0.8)
        .padding(2).padding(.trailing, 6)
        .background(.white.opacity(0.06), in: Capsule()).padding(.horizontal, 12)
    }

    private func row(_ chat: Chat) -> some View {
        HStack(spacing: 14) {
            Portrait(key: chat.id, size: 54, rings: true)
                .overlay(alignment: .bottomTrailing) {
                    if chat.online {
                        Circle().fill(.green).frame(width: 12, height: 12)
                            .overlay { Circle().stroke(.black, lineWidth: 1.5) }
                    }
                }
            VStack(spacing: 4) {
                HStack(spacing: 4) {
                    Text(chat.name).font(.headline)
                    if chat.id == "anna" { Image(systemName: "star.fill").foregroundStyle(.blue).font(.caption) }
                    Spacer()
                    if chat.read {
                        Path { p in
                            p.move(to: CGPoint(x: 0, y: 6))
                            p.addLine(to: CGPoint(x: 4, y: 10))
                            p.addLine(to: CGPoint(x: 12, y: 2))
                            p.move(to: CGPoint(x: 9, y: 10))
                            p.addLine(to: CGPoint(x: 17, y: 2))
                        }.stroke(.blue, lineWidth: 1.5).frame(width: 18, height: 12)
                    }
                    Text(chat.time).font(.footnote).foregroundStyle(.secondary)
                }
                HStack {
                    Text(chat.line).font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
                    Spacer()
                    if chat.pinned {
                        Image(systemName: "pin.fill").rotationEffect(.degrees(40))
                            .font(.subheadline).foregroundStyle(.gray)
                    } else if chat.unread > 0 {
                        Text("\(chat.unread)").font(.caption.bold()).frame(width: 20, height: 20)
                            .background(.blue, in: Circle())
                    }
                }.frame(minHeight: 20)
            }
        }
        .padding(.horizontal, 14).frame(minHeight: 72)
        .background(.white.opacity(chat.pinned ? 0.035 : 0))
        .overlay(alignment: .bottom) { Color(white: 0.28).frame(height: 0.8).padding(.leading, 82) }
    }

    private var dock: some View {
        HStack {
            HStack(spacing: 0) {
                tab("Contacts", "person.crop.circle.fill")
                tab("Calls", "phone.fill")
                tab("Chats", "bubble.left.and.bubble.right.fill").foregroundStyle(.blue)
                    .background(.black.opacity(0.25), in: Capsule())
                tab("Settings", "gearshape.fill")
            }.padding(4).storyGlass()
            Image(systemName: "magnifyingglass").font(.title2).frame(width: 62, height: 62).storyGlass()
        }.padding(.horizontal, 12)
    }

    private func tab(_ name: String, _ symbol: String) -> some View {
        VStack(spacing: 4) {
            Image(systemName: symbol).font(.title3)
            Text(name).font(.system(size: 11, weight: .medium)).minimumScaleFactor(0.78).lineLimit(1)
        }.frame(maxWidth: .infinity, minHeight: 54)
    }
}
