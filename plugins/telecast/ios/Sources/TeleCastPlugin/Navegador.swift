import Foundation
import UIKit
import WebKit

// Navegador propio de Mi Tele: abre la página oficial de un canal (Telefe) dentro de la app,
// con "‹ Volver" arriba y el botón "Mandar a la tele" (duplica la pantalla al Chromecast).
final class Navegador: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    let url: URL
    let titulo: String
    var alMandar: ((Navegador) -> Void)?
    var alCortar: (() -> Void)?

    private var web: WKWebView!
    private let barra = UIView()
    private let bVolver = UIButton(type: .system)
    private let bTele = UIButton(type: .system)
    private let lTitulo = UILabel()
    private let lEstado = UILabel()
    private(set) var enTele = false

    init(url: URL, titulo: String) { self.url = url; self.titulo = titulo; super.init(nibName: nil, bundle: nil) }
    required init?(coder: NSCoder) { fatalError() }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    // Pone el reproductor oficial grande (16:9, centrado) y avisa a la app dónde quedó, para filmar solo el video
    private let ajuste = """
    (function(){
      if (window.__mt) return; window.__mt = 1;
      var ultimoClic = 0;
      function reproductor(){ return Array.prototype.find.call(document.querySelectorAll('iframe'), function(x){ return /mdstrm\\.com\\/live-stream/.test(x.src); }); }
      function tocarVivo(){
        if (Date.now() - ultimoClic < 4000) return;
        var t = document.querySelector('[data-player-url*="live-stream"]');
        if (t) { ultimoClic = Date.now(); try { t.click(); } catch(e){} }
      }
      function grande(){
        var f = reproductor();
        if (!f) { tocarVivo(); return; }
        var p = f.parentElement;
        while (p && p !== document.documentElement) {
          ['transform','filter','contain','will-change','perspective'].forEach(function(k){ p.style.setProperty(k, k === 'will-change' ? 'auto' : 'none', 'important'); });
          p.style.setProperty('overflow', 'visible', 'important');
          p.style.setProperty('z-index', '2147483647', 'important');
          p = p.parentElement;
        }
        var w = window.innerWidth, h = Math.round(w * 9 / 16);
        if (h > window.innerHeight) { h = window.innerHeight; w = Math.round(h * 16 / 9); }
        var top = Math.max(0, Math.round((window.innerHeight - h) / 2)), left = Math.round((window.innerWidth - w) / 2);
        f.style.cssText = 'position:fixed!important;top:'+top+'px!important;left:'+left+'px!important;width:'+w+'px!important;height:'+h+'px!important;z-index:2147483647!important;border:0!important;background:#000!important;max-width:none!important;max-height:none!important;transform:none!important;box-shadow:0 0 0 200vmax #000!important;';
        document.documentElement.style.overflow = 'hidden';
        try { window.webkit.messageHandlers.recuadro.postMessage({x:left, y:top, w:w, h:h}); } catch(e){}
      }
      setInterval(grande, 1500);
      window.addEventListener('resize', grande);
    })();
    """

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        let conf = WKWebViewConfiguration()
        conf.allowsInlineMediaPlayback = true
        conf.mediaTypesRequiringUserActionForPlayback = []
        conf.allowsPictureInPictureMediaPlayback = false
        conf.preferences.javaScriptCanOpenWindowsAutomatically = false
        conf.userContentController.addUserScript(WKUserScript(source: ajuste, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        conf.userContentController.add(self, name: "recuadro")
        web = WKWebView(frame: .zero, configuration: conf)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.backgroundColor = .black
        web.allowsBackForwardNavigationGestures = false
        web.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"

        barra.backgroundColor = UIColor(red: 0.05, green: 0.06, blue: 0.08, alpha: 1)
        bVolver.setTitle("‹ Volver", for: .normal)
        bVolver.titleLabel?.font = .systemFont(ofSize: 18, weight: .semibold)
        bVolver.tintColor = .white
        bVolver.addTarget(self, action: #selector(volver), for: .touchUpInside)
        lTitulo.text = titulo
        lTitulo.textColor = .white
        lTitulo.font = .systemFont(ofSize: 17, weight: .bold)
        lTitulo.textAlignment = .center
        bTele.titleLabel?.font = .systemFont(ofSize: 15, weight: .bold)
        bTele.layer.cornerRadius = 16
        bTele.contentEdgeInsets = UIEdgeInsets(top: 7, left: 12, bottom: 7, right: 12)
        bTele.addTarget(self, action: #selector(tele), for: .touchUpInside)
        lEstado.textColor = UIColor(white: 0.85, alpha: 1)
        lEstado.font = .systemFont(ofSize: 14, weight: .medium)
        lEstado.textAlignment = .center
        lEstado.numberOfLines = 2
        lEstado.isHidden = true
        pintarBoton()

        [web, barra, lEstado].forEach { $0.translatesAutoresizingMaskIntoConstraints = false; view.addSubview($0) }
        [bVolver, lTitulo, bTele].forEach { $0.translatesAutoresizingMaskIntoConstraints = false; barra.addSubview($0) }
        let g = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            barra.topAnchor.constraint(equalTo: view.topAnchor),
            barra.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            barra.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            barra.bottomAnchor.constraint(equalTo: g.topAnchor, constant: 52),
            bVolver.leadingAnchor.constraint(equalTo: g.leadingAnchor, constant: 12),
            bVolver.bottomAnchor.constraint(equalTo: barra.bottomAnchor, constant: -8),
            bTele.trailingAnchor.constraint(equalTo: g.trailingAnchor, constant: -12),
            bTele.centerYAnchor.constraint(equalTo: bVolver.centerYAnchor),
            lTitulo.centerXAnchor.constraint(equalTo: barra.centerXAnchor),
            lTitulo.centerYAnchor.constraint(equalTo: bVolver.centerYAnchor),
            lTitulo.leadingAnchor.constraint(greaterThanOrEqualTo: bVolver.trailingAnchor, constant: 8),
            lTitulo.trailingAnchor.constraint(lessThanOrEqualTo: bTele.leadingAnchor, constant: -8),
            web.topAnchor.constraint(equalTo: barra.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            lEstado.leadingAnchor.constraint(equalTo: g.leadingAnchor, constant: 16),
            lEstado.trailingAnchor.constraint(equalTo: g.trailingAnchor, constant: -16),
            lEstado.bottomAnchor.constraint(equalTo: g.bottomAnchor, constant: -18)
        ])
        view.bringSubviewToFront(lEstado)

        // volver deslizando desde el borde izquierdo
        let borde = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(deslizar(_:)))
        borde.edges = .left
        view.addGestureRecognizer(borde)

        web.load(URLRequest(url: url))
    }

    private func pintarBoton() {
        if enTele {
            bTele.setTitle("■ Cortar tele", for: .normal)
            bTele.backgroundColor = UIColor(red: 0.85, green: 0.2, blue: 0.2, alpha: 1)
        } else {
            bTele.setTitle("📺 A la tele", for: .normal)
            bTele.backgroundColor = UIColor(red: 0.2, green: 0.45, blue: 0.95, alpha: 1)
        }
        bTele.tintColor = .white
    }

    func estado(_ texto: String?, enTele: Bool? = nil) {
        DispatchQueue.main.async {
            if let e = enTele { self.enTele = e; self.pintarBoton(); UIApplication.shared.isIdleTimerDisabled = e }
            self.lEstado.text = texto
            self.lEstado.isHidden = (texto ?? "").isEmpty
        }
    }

    @objc private func tele() {
        if enTele { alCortar?(); estado(nil, enTele: false); return }
        alMandar?(self)
    }

    @objc private func deslizar(_ g: UIScreenEdgePanGestureRecognizer) { if g.state == .recognized { volver() } }

    @objc private func volver() {
        if enTele {
            let a = UIAlertController(title: "¿Volver a los canales?", message: "Si volvés se corta lo que estás mandando a la tele.", preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Seguir mirando", style: .cancel))
            a.addAction(UIAlertAction(title: "Volver y cortar", style: .destructive) { _ in self.cerrar() })
            present(a, animated: true)
            return
        }
        cerrar()
    }

    private func cerrar() {
        if enTele { alCortar?() }
        UIApplication.shared.isIdleTimerDisabled = false
        web.stopLoading()
        web.configuration.userContentController.removeScriptMessageHandler(forName: "recuadro")
        dismiss(animated: true)
    }

    // recuadro del video en la pantalla (para filmar solo eso)
    func userContentController(_ uc: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let d = m.body as? [String: Any] else { return }
        let n = { (k: String) -> CGFloat in CGFloat((d[k] as? NSNumber)?.doubleValue ?? 0) }
        DispatchQueue.main.async {
            let r = CGRect(x: n("x"), y: n("y"), width: n("w"), height: n("h"))
            Espejo.shared.recorte = self.web.convert(r, to: nil)
        }
    }

    // nada de ventanas nuevas ni salir a publicidades: solo Telefe y su reproductor
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { nil }
    func webView(_ webView: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard a.targetFrame?.isMainFrame ?? false else { decisionHandler(.allow); return }
        let h = a.request.url?.host ?? ""
        decisionHandler(h.hasSuffix("telefe.com") || h.hasSuffix(url.host ?? "") || a.request.url?.scheme == "about" ? .allow : .cancel)
    }
}
