// IlmuAmal барои macOS: худи сайт дар равзанаи худ (WKWebView).
// Сохтан: tools/build_macos.sh <суроғаи сайт> — Xcode-и пурра лозим нест.
import Cocoa
import WebKit

final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate {
    var window: NSWindow!
    var web: WKWebView!

    var server: String {
        get { UserDefaults.standard.string(forKey: "server") ?? (Bundle.main.object(forInfoDictionaryKey: "IlmuServer") as? String ?? "http://127.0.0.1:8011") }
        set { UserDefaults.standard.set(newValue, forKey: "server") }
    }
    var home: URL? { URL(string: server + "/") }

    func applicationDidFinishLaunching(_ n: Notification) {
        buildMenu()
        let conf = WKWebViewConfiguration()
        conf.mediaTypesRequiringUserActionForPlayback = []  // овози муаллим
        conf.applicationNameForUserAgent = "Version/18.0 Safari/605.1.15 IlmuAmalApp/1.4"
        conf.preferences.isElementFullscreenEnabled = true  // лаборатория, олимпиада
        web = WKWebView(frame: .zero, configuration: conf)
        web.navigationDelegate = self
        web.uiDelegate = self
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1240, height: 840),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "IlmuAmal"
        window.minSize = NSSize(width: 380, height: 560)
        window.contentView = web
        window.center()
        window.setFrameAutosaveName("main")
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        load()
    }

    @objc func load() {
        guard let u = home else { return offline() }
        web.load(URLRequest(url: u, timeoutInterval: 20))
    }

    // Пас аз саҳифаи «дастрас нест» суроға нест — аз аввал
    @objc func reload() { web.url?.host == nil ? load() : { _ = web.reload() }() }
    @objc func goBack() { web.goBack() }

    func offline() {
        let html = """
        <meta charset=utf-8><body style="font:17px -apple-system;background:#f0eadd;color:#211f1b;display:grid;place-items:center;height:90vh;text-align:center">
        <div><h2>Сервер дастрас нест</h2><p>Интернетро санҷед ва ⌘R-ро пахш кунед.<br>Проверьте интернет и нажмите ⌘R.</p></div>
        """
        web.loadHTMLString(html, baseURL: nil)
    }

    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        if (e as NSError).code != NSURLErrorCancelled { offline() }
    }

    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { load() }

    // Танҳо худи сайт дар равзана; ҳар пайванди дигар — дар браузер
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler d: @escaping (WKNavigationActionPolicy) -> Void) {
        guard a.targetFrame?.isMainFrame == true, let u = a.request.url, let s = u.scheme, s.hasPrefix("http"), u.host != home?.host else { return d(.allow) }
        NSWorkspace.shared.open(u)
        d(.cancel)
    }

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, u.scheme?.hasPrefix("http") == true {
            if u.host == home?.host { w.load(a.request) } else { NSWorkspace.shared.open(u) }
        }
        return nil
    }

    // Камера ва микрофон танҳо барои худи сайт; macOS худаш ҳам иҷозат мепурсад
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type t: WKMediaCaptureType, decisionHandler d: @escaping (WKPermissionDecision) -> Void) {
        d(o.host == home?.host ? .grant : .deny)
    }

    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler c: @escaping (Bool) -> Void) {
        let al = NSAlert()
        al.messageText = m
        al.addButton(withTitle: "OK")
        al.addButton(withTitle: "Бекор / Отмена")
        c(al.runModal() == .alertFirstButtonReturn)
    }

    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler c: @escaping () -> Void) {
        let al = NSAlert()
        al.messageText = m
        al.runModal()
        c()
    }

    @objc func editServer() {
        let al = NSAlert()
        al.messageText = "Суроғаи сервер / Адрес сервера"
        let f = NSTextField(frame: NSRect(x: 0, y: 0, width: 300, height: 24))
        f.stringValue = server
        al.accessoryView = f
        al.addButton(withTitle: "OK")
        al.addButton(withTitle: "Бекор / Отмена")
        guard al.runModal() == .alertFirstButtonReturn else { return }
        var s = f.stringValue.trimmingCharacters(in: .whitespaces)
        while s.hasSuffix("/") { s.removeLast() }
        if !s.contains("://") { s = "http://" + s }
        guard URL(string: s)?.host != nil else { return }
        server = s
        load()
    }

    func buildMenu() {
        let main = NSMenu()
        func add(_ title: String, _ items: [NSMenuItem]) {
            let i = NSMenuItem(), m = NSMenu(title: title)
            items.forEach(m.addItem)
            i.submenu = m
            main.addItem(i)
        }
        func item(_ t: String, _ s: Selector, _ k: String) -> NSMenuItem { NSMenuItem(title: t, action: s, keyEquivalent: k) }
        add("IlmuAmal", [
            item("Дар бораи IlmuAmal", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), ""),
            item("Суроғаи сервер…", #selector(editServer), ","),
            .separator(),
            item("Пӯшидан", #selector(NSApplication.terminate(_:)), "q"),
        ])
        add("Таҳрир", [
            item("Буридан", #selector(NSText.cut(_:)), "x"), item("Нусха", #selector(NSText.copy(_:)), "c"),
            item("Гузоштан", #selector(NSText.paste(_:)), "v"), item("Ҳамаро интихоб", #selector(NSText.selectAll(_:)), "a"),
        ])
        add("Намоиш", [
            item("Аз нав бор кардан", #selector(reload), "r"),
            item("Бозгашт", #selector(goBack), "["),
            item("Саҳифаи асосӣ", #selector(load), "h"),
            item("Экрани пурра", #selector(NSWindow.toggleFullScreen(_:)), "f"),
        ])
        NSApp.mainMenu = main
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ a: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
let delegate = App()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
