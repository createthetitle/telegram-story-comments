import SwiftUI

struct StoryView: View {
    @Environment(Discussion.self) private var model
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var phase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @State private var reading = false
    @State private var elapsed = 0.0
    @State private var turn = 0
    @GestureState private var held = false
    private let duration = 23.0

    var body: some View {
        GeometryReader { frame in
            let height = reading ? frame.size.height * 0.32 : max(1, frame.size.height - 60)
            VStack(spacing: 0) {
                photo
                    .frame(width: reading ? height * 9 / 16 : frame.size.width, height: height)
                    .clipShape(RoundedRectangle(cornerRadius: 13))
                    .overlay { if !reading { controls } }
                    .padding(.bottom, reading ? 10 : 0)
                if reading {
                    CommentSheet(close: closeComments)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                } else {
                    actions.frame(height: 60).transition(.opacity)
                }
            }
            .frame(width: frame.size.width, height: frame.size.height, alignment: .top)
        }
        .background {
            Color.black.ignoresSafeArea()
            if reading {
                GeometryReader { frame in
                    Image(uiImage: Artwork.skyline).resizable().scaledToFill()
                        .frame(width: frame.size.width, height: frame.size.height)
                        .clipped().blur(radius: 40).opacity(0.44)
                }.ignoresSafeArea()
            }
        }
        .onChange(of: model.posts.count) { _, _ in
            turn = 0
            elapsed = 0
        }
        .task {
            while !Task.isCancelled {
                let start = ContinuousClock.now
                do { try await Task.sleep(for: .milliseconds(33)) } catch { return }
                guard !reading, phase == .active, !held, !voiceOver else { continue }
                let delta = start.duration(to: .now).components
                let seconds = Double(delta.seconds) + Double(delta.attoseconds) / 1e18
                elapsed += min(0.08, seconds)
                if elapsed >= duration { dismiss(); return }
                let next = Int(elapsed / 2.55)
                if next != turn {
                    withAnimation(reduceMotion ? nil : .smooth(duration: 0.5)) { turn = next }
                }
            }
        }
    }

    private var photo: some View {
        GeometryReader { frame in
            Image(uiImage: Artwork.skyline).resizable().scaledToFill()
                .frame(width: frame.size.width, height: frame.size.height)
                .clipped()
                .overlay {
                    if !reading {
                        LinearGradient(colors: [.black.opacity(0.56), .clear, .clear, .black.opacity(0.42)],
                                       startPoint: .top, endPoint: .bottom)
                    }
                }
                .contentShape(Rectangle())
                .onTapGesture { if reading { closeComments() } }
                .simultaneousGesture(DragGesture(minimumDistance: 0)
                    .updating($held) { _, state, _ in state = true }
                    .onEnded { value in
                        guard !reading else { return }
                        if value.translation.height < -45 { openComments() }
                        if value.translation.height > 65 { dismiss() }
                    })
        }
    }

    private var controls: some View {
        VStack(spacing: 9) {
            GeometryReader { bar in
                Capsule().fill(.white.opacity(0.35))
                    .overlay(alignment: .leading) {
                        Capsule().fill(.white).frame(width: bar.size.width * elapsed / duration)
                    }
            }.frame(height: 2)
            HStack(spacing: 9) {
                Portrait(key: "wander", size: 33)
                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 4) {
                        Text("Wander").font(.subheadline.bold())
                        Image(systemName: "checkmark.seal.fill").font(.caption)
                            .symbolRenderingMode(.palette).foregroundStyle(.white, .blue)
                    }
                    Text("24 minutes ago").font(.caption).opacity(0.8)
                }
                Spacer()
                Image(systemName: "speaker.slash").accessibilityHidden(true)
                Image(systemName: "ellipsis.circle").padding(.leading, 10).accessibilityHidden(true)
                Button { dismiss() } label: {
                    Image(systemName: "xmark").frame(width: 40, height: 40).contentShape(Rectangle())
                }.accessibilityLabel("Close story")
            }.font(.title3).padding(.leading, 4)
            Spacer()
            Button(action: openComments) {
                CommentWheel(cards: model.preview, turn: turn)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.bottom, 8)
            .accessibilityHint("Opens all comments")
        }.padding(9)
    }

    private var actions: some View {
        HStack(spacing: 0) {
            Image(systemName: "eye")
            Text("6.1K").padding(.leading, 5)
            Spacer()
            Image(systemName: "arrowshape.turn.up.right").padding(.trailing, 16)
            Image(systemName: "arrow.2.squarepath")
            Text("9").padding(.leading, 4)
            Spacer()
            Button(action: openComments) {
                HStack(spacing: 5) {
                    Image(systemName: "bubble.right")
                    Text("\(model.posts.count)")
                }.frame(minHeight: 44).contentShape(Rectangle())
            }.accessibilityLabel("\(model.posts.count) comments")
            Spacer()
            Button {
                model.storyLiked.toggle()
            } label: {
                HStack(spacing: 5) {
                    Image(systemName: model.storyLiked ? "heart.fill" : "heart")
                        .foregroundStyle(model.storyLiked ? Color.pink : Color.white)
                        .symbolEffect(.bounce, value: model.storyLiked)
                    Text(model.storyLiked ? "372" : "371")
                }.frame(minHeight: 44).contentShape(Rectangle())
            }.accessibilityLabel(model.storyLiked ? "Unlike story" : "Like story")
        }.font(.body).imageScale(.large).padding(.horizontal, 16)
    }

    private func openComments() {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.4)) { reading = true }
    }

    private func closeComments() {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.4)) { reading = false }
    }
}

private struct CommentWheel: View {
    let cards: [Comment]
    let turn: Int

    var body: some View {
        HStack(spacing: 5) {
            ZStack {
                ForEach(cards.indices, id: \.self) { i in
                    // Counter-rotate each portrait as it moves around the hub.
                    let degrees = Double(i - turn) * 120 + 28
                    let front = i == turn % cards.count
                    Portrait(key: cards[i].avatar, size: front ? 30 : 21)
                        .overlay { Circle().stroke(.black.opacity(0.5), lineWidth: 1) }
                        .rotationEffect(.degrees(-degrees))
                        .offset(x: 17)
                        .rotationEffect(.degrees(degrees))
                        .opacity(front ? 1 : 0.7)
                        .zIndex(front ? 1 : 0)
                }
            }.frame(width: 58, height: 54)
            if !cards.isEmpty {
                Text(verbatim: cards[turn % cards.count].text)
                    .font(.system(size: 16, weight: .medium))
                    .lineLimit(1)
                    .id(turn)
                    .transition(.asymmetric(insertion: .push(from: .bottom), removal: .opacity))
                    .padding(.horizontal, 15).frame(height: 42)
                    .clipShape(Capsule()).storyGlass()
            }
        }.contentShape(Rectangle())
    }
}
