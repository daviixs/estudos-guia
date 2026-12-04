import SwiftUI

/// Blocos de uma nota: texto + embeds de imagem (Obsidian / markdown).
enum NoteContentBlock: Identifiable, Equatable {
    case text(String)
    case image(name: String)

    var id: String {
        switch self {
        case .text(let value):
            "text-\(value.hashValue)"
        case .image(let name):
            "image-\(name)"
        }
    }
}

enum NoteContentParser {
    /// Suporta `![[file.png]]` (Obsidian) e `![alt](file.png)`.
    static func parse(_ markdown: String) -> [NoteContentBlock] {
        let pattern =
            #"!\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]|!\[([^\]]*)\]\(([^)]+)\)"#
        guard let regex = try? NSRegularExpression(pattern: pattern) else {
            return [.text(markdown)]
        }

        let ns = markdown as NSString
        let full = NSRange(location: 0, length: ns.length)
        let matches = regex.matches(in: markdown, range: full)

        var blocks: [NoteContentBlock] = []
        var cursor = 0

        for match in matches {
            if match.range.location > cursor {
                let slice = ns.substring(
                    with: NSRange(location: cursor, length: match.range.location - cursor)
                )
                appendText(slice, to: &blocks)
            }

            if match.range(at: 1).location != NSNotFound {
                let raw = ns.substring(with: match.range(at: 1)).trimmingCharacters(in: .whitespaces)
                let name = (raw as NSString).lastPathComponent
                blocks.append(.image(name: name))
            } else if match.range(at: 3).location != NSNotFound {
                let raw = ns.substring(with: match.range(at: 3)).trimmingCharacters(in: .whitespaces)
                let name = (raw as NSString).lastPathComponent
                blocks.append(.image(name: name))
            }

            cursor = match.range.location + match.range.length
        }

        if cursor < ns.length {
            appendText(ns.substring(from: cursor), to: &blocks)
        }

        return blocks.isEmpty ? [.text(markdown)] : blocks
    }

    private static func appendText(_ raw: String, to blocks: inout [NoteContentBlock]) {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        blocks.append(.text(raw))
    }
}

struct MarkdownNoteContent: View {
    let markdown: String
    let apiBaseURL: URL

    var body: some View {
        LazyVStack(alignment: .leading, spacing: 14) {
            ForEach(NoteContentParser.parse(markdown)) { block in
                switch block {
                case .text(let text):
                    Text(text)
                        .font(Theme.bodyFont)
                        .foregroundStyle(Theme.text)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .textSelection(.enabled)
                case .image(let name):
                    VaultRemoteImage(name: name, apiBaseURL: apiBaseURL)
                }
            }
        }
    }
}

private struct VaultRemoteImage: View {
    let name: String
    let apiBaseURL: URL

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            AsyncImage(url: assetURL) { phase in
                switch phase {
                case .empty:
                    ProgressView()
                        .frame(maxWidth: .infinity, minHeight: 120)
                case .success(let image):
                    image
                        .resizable()
                        .scaledToFit()
                        .frame(maxWidth: .infinity)
                        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 12, style: .continuous)
                                .stroke(Theme.hairline, lineWidth: 1)
                        )
                case .failure:
                    Text("Nao foi possivel carregar: \(name)")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.muted)
                        .padding(12)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color.white.opacity(0.04))
                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                @unknown default:
                    EmptyView()
                }
            }

            Text(name)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.muted)
        }
    }

    private var assetURL: URL? {
        var components = URLComponents(
            url: apiBaseURL.appendingPathComponent("api/vault/asset"),
            resolvingAgainstBaseURL: false
        )
        components?.queryItems = [URLQueryItem(name: "name", value: name)]
        return components?.url
    }
}
