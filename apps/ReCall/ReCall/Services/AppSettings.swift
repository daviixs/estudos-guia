import Foundation
import Observation

@MainActor
@Observable
final class AppSettings {
    static let shared = AppSettings()

    private enum Keys {
        static let apiBaseURL = "apiBaseURL"
        static let llmProvider = "llmProvider"
        static let vaultPath = "vaultPath"
        static let lastVaultDayFolder = "lastVaultDayFolder"
    }

    var apiBaseURL: String {
        didSet { UserDefaults.standard.set(apiBaseURL, forKey: Keys.apiBaseURL) }
    }

    /// Provider preferido (enviado ao backend). Default de produto: openrouter.
    var llmProvider: String {
        didSet { UserDefaults.standard.set(llmProvider, forKey: Keys.llmProvider) }
    }

    /// Raiz local do vault (cada usuario escolhe a pasta no Mac). Nao vai para o git.
    var vaultPath: String {
        didSet { UserDefaults.standard.set(vaultPath, forKey: Keys.vaultPath) }
    }

    /// Ultima pasta do dia usada para gerar pacote LLM.
    var lastVaultDayFolder: String {
        didSet { UserDefaults.standard.set(lastVaultDayFolder, forKey: Keys.lastVaultDayFolder) }
    }

    static let defaultAPIBaseURL = "https://api.recall.davixs.com.br"

    var apiBaseURLValue: URL {
        URL(string: apiBaseURL.trimmingCharacters(in: .whitespacesAndNewlines))
            ?? URL(string: Self.defaultAPIBaseURL)!
    }

    private init() {
        let defaults = UserDefaults.standard
        self.apiBaseURL = defaults.string(forKey: Keys.apiBaseURL) ?? Self.defaultAPIBaseURL
        self.llmProvider = defaults.string(forKey: Keys.llmProvider) ?? "openrouter"
        self.vaultPath = defaults.string(forKey: Keys.vaultPath) ?? ""
        self.lastVaultDayFolder = defaults.string(forKey: Keys.lastVaultDayFolder) ?? ""
    }
}
