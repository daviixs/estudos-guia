import SwiftUI

struct SettingsView: View {
    @Bindable var settings: AppSettings
    @State private var llmStatus: APILLMStatus?
    @State private var message: String?
    @State private var isBusy = false
    @State private var draftKey = ""
    @State private var keychainHasKey = false

    private let api = EstudosAPIClient()

    private let providerChoices = [
        "openrouter",
        "openai",
        "anthropic",
        "google",
        "groq",
        "deepseek",
        "mistral",
        "mock"
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                header

                sectionCard(title: "Conexão") {
                    fieldLabel("URL da API")
                    settingsField(AppSettings.defaultAPIBaseURL, text: $settings.apiBaseURL)

                    fieldLabel("Pasta Estudos (vault)")
                    settingsField("/caminho/para/Estudos", text: $settings.vaultPath)
                    Text("Cada usuário aponta a pasta no Mac. Use ESTUDOS para sync e ver .md.")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.muted)
                        .fixedSize(horizontal: false, vertical: true)
                }

                sectionCard(title: "LLM") {
                    fieldLabel("Provider")
                    Picker("Provider", selection: $settings.llmProvider) {
                        ForEach(providerChoices, id: \.self) { id in
                            Text(label(for: id)).tag(id)
                        }
                    }
                    .labelsHidden()
                    .pickerStyle(.menu)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .onChange(of: settings.llmProvider) { _, _ in
                        refreshKeychainFlag()
                        Task { await injectKeychainIfNeeded() }
                    }

                    Text("Default: OpenRouter. Sem key (Keychain ou .env) → mock.")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.muted)
                        .fixedSize(horizontal: false, vertical: true)

                    if settings.llmProvider != "mock" {
                        fieldLabel("API key (Keychain)")
                        SecureField("cola a key aqui — não fica no git", text: $draftKey)
                            .textFieldStyle(.plain)
                            .font(Theme.bodyFont)
                            .padding(10)
                            .background(fieldBackground)
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 10, style: .continuous)
                                    .stroke(Theme.hairline, lineWidth: 1)
                            )

                        Text(keychainStatusLabel)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.muted)
                            .fixedSize(horizontal: false, vertical: true)

                        HStack(spacing: 10) {
                            primaryButton(
                                isBusy ? "…" : "GUARDAR NO KEYCHAIN",
                                disabled: isBusy || draftKey.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
                            ) {
                                Task { await saveKey() }
                            }
                            secondaryButton("REMOVER", disabled: isBusy || !keychainHasKey) {
                                Task { await removeKey() }
                            }
                        }
                    }
                }

                sectionCard(title: "Ações") {
                    HStack(spacing: 10) {
                        primaryButton(isBusy ? "…" : "TESTAR API", disabled: isBusy) {
                            Task { await refreshStatus() }
                        }
                        secondaryButton("APLICAR PROVIDER", disabled: isBusy) {
                            Task { await applyProvider() }
                        }
                    }

                    if let message {
                        Text(message)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.muted)
                            .fixedSize(horizontal: false, vertical: true)
                    }

                    if let llmStatus {
                        Divider().overlay(Theme.hairline)

                        Text("Ativo: \(llmStatus.active)\(llmStatus.fallbackToMock ? " (fallback mock)" : "")")
                            .font(Theme.bodyFont)
                            .foregroundStyle(Theme.textPrimary)
                        Text("Modelo: \(llmStatus.model ?? "—")")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.muted)

                        ForEach(llmStatus.providers) { row in
                            HStack(spacing: 8) {
                                Text(row.name)
                                    .font(Theme.metaFont)
                                    .foregroundStyle(Theme.textPrimary)
                                    .lineLimit(1)
                                Spacer(minLength: 8)
                                Text(rowSourceLabel(row))
                                    .font(Theme.metaFont)
                                    .foregroundStyle(row.configured ? Theme.accent : Theme.muted)
                                    .lineLimit(1)
                                if row.selected {
                                    Circle()
                                        .fill(Theme.accent)
                                        .frame(width: 6, height: 6)
                                }
                            }
                        }
                    }
                }
            }
            .frame(maxWidth: 560, alignment: .leading)
            .frame(maxWidth: .infinity)
            .padding(Theme.gutter)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .task {
            refreshKeychainFlag()
            await injectKeychainIfNeeded()
            await refreshStatus()
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 6) {
            DotMatrixText(text: "AJUSTES", dot: 2.6, gap: 1.1, lit: Theme.accent)
            Text("Backend local + LLM. A API key fica no Keychain do Mac (nunca no git).")
                .font(Theme.bodyFont)
                .foregroundStyle(Theme.muted)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private func sectionCard<Content: View>(
        title: String,
        @ViewBuilder content: () -> Content
    ) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title.uppercased())
                .font(Theme.metaFont)
                .foregroundStyle(Theme.accent)
            content()
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .liquidGlassCard(cornerRadius: 18)
    }

    private func fieldLabel(_ title: String) -> some View {
        Text(title)
            .font(Theme.metaFont)
            .foregroundStyle(Theme.accent)
    }

    private func settingsField(_ placeholder: String, text: Binding<String>) -> some View {
        TextField(placeholder, text: text)
            .textFieldStyle(.plain)
            .font(Theme.bodyFont)
            .padding(10)
            .background(fieldBackground)
            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 10, style: .continuous)
                    .stroke(Theme.hairline, lineWidth: 1)
            )
    }

    private var fieldBackground: some View {
        Color.white.opacity(0.06)
    }

    private func primaryButton(
        _ title: String,
        disabled: Bool,
        action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            Text(title)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.bg)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(Theme.accent)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
        .buttonStyle(.plain)
        .disabled(disabled)
        .opacity(disabled ? 0.45 : 1)
    }

    private func secondaryButton(
        _ title: String,
        disabled: Bool,
        action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            Text(title)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.accent)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(Color.white.opacity(0.06))
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .stroke(Theme.hairline, lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
        .disabled(disabled)
        .opacity(disabled ? 0.45 : 1)
    }

    private var keychainStatusLabel: String {
        if keychainHasKey {
            return "Keychain: key guardada para \(settings.llmProvider). .env só como fallback de dev."
        }
        return "Keychain: sem key para \(settings.llmProvider)."
    }

    private func label(for id: String) -> String {
        switch id {
        case "openrouter": "OpenRouter (default)"
        case "openai": "OpenAI"
        case "anthropic": "Anthropic"
        case "google": "Google Gemini"
        case "groq": "Groq"
        case "deepseek": "DeepSeek"
        case "mistral": "Mistral"
        case "mock": "Mock local"
        default: id
        }
    }

    private func rowSourceLabel(_ row: APILLMProviderRow) -> String {
        if !row.configured { return "sem key" }
        switch row.keySource {
        case "runtime": return "key · Keychain"
        case "env": return "key · .env"
        default: return "key ok"
        }
    }

    private func refreshKeychainFlag() {
        keychainHasKey = settings.llmProvider != "mock"
            && KeychainStore.hasLLMKey(provider: settings.llmProvider)
    }

    private func injectKeychainIfNeeded() async {
        guard settings.llmProvider != "mock" else { return }
        do {
            if let status = try await api.syncLLMKeyFromKeychain(provider: settings.llmProvider) {
                llmStatus = status
            }
        } catch {
            // API pode estar offline; Keychain continua intacto.
        }
    }

    private func refreshStatus() async {
        isBusy = true
        defer { isBusy = false }
        refreshKeychainFlag()
        do {
            _ = try await api.health()
            _ = try await api.syncLLMKeyFromKeychain(provider: settings.llmProvider)
            llmStatus = try await api.fetchLLMStatus()
            message = "API ok em \(settings.apiBaseURL)"
        } catch {
            llmStatus = nil
            message = "Falha: \(error.localizedDescription)"
        }
    }

    private func applyProvider() async {
        isBusy = true
        defer { isBusy = false }
        do {
            llmStatus = try await api.setLLMProvider(settings.llmProvider)
            _ = try await api.syncLLMKeyFromKeychain(provider: settings.llmProvider)
            llmStatus = try await api.fetchLLMStatus()
            message = "Provider aplicado: \(settings.llmProvider)"
            refreshKeychainFlag()
        } catch {
            message = "Não aplicou: \(error.localizedDescription)"
        }
    }

    private func saveKey() async {
        isBusy = true
        defer { isBusy = false }
        let provider = settings.llmProvider
        let key = draftKey
        do {
            try KeychainStore.saveLLMKey(provider: provider, key: key)
            draftKey = ""
            refreshKeychainFlag()
            llmStatus = try await api.setLLMKey(provider: provider, apiKey: key)
            message = "Key no Keychain · injectada na API (\(provider))"
        } catch {
            message = "Falha ao guardar key: \(error.localizedDescription)"
        }
    }

    private func removeKey() async {
        isBusy = true
        defer { isBusy = false }
        let provider = settings.llmProvider
        do {
            try KeychainStore.deleteLLMKey(provider: provider)
            refreshKeychainFlag()
            llmStatus = try await api.clearLLMKey(provider: provider)
            message = "Key removida do Keychain e da API (\(provider))"
        } catch {
            message = "Falha ao remover: \(error.localizedDescription)"
        }
    }
}
