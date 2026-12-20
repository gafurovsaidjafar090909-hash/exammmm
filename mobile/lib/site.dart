import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

/// Барнома — худи сайт дар WebView. Пайвандҳо ба сайтҳои дигар дар браузер кушода мешаванд.
class SiteScreen extends StatefulWidget {
  const SiteScreen({super.key, required this.url});
  final String url;
  @override
  State<SiteScreen> createState() => _SiteScreenState();
}

class _SiteScreenState extends State<SiteScreen> {
  late final WebViewController web;
  bool failed = false, loading = true, dark = false;
  OverlayEntry? full;
  String get host => Uri.parse(widget.url).authority;
  bool get ru => Localizations.localeOf(context).languageCode == 'ru';

  @override
  void initState() {
    super.initState();
    web = WebViewController(onPermissionRequest: _permission)
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      // Ранги навори боло мувофиқи мавзӯи сайт (равшан / торик)
      ..addJavaScriptChannel('IlmuTheme', onMessageReceived: (m) {
        if (mounted) setState(() => dark = m.message == 'dark');
      })
      ..setNavigationDelegate(NavigationDelegate(
        onPageStarted: (_) => failed = false,
        onPageFinished: (_) {
          if (!mounted) return;
          setState(() => loading = false);
          web.runJavaScript('(()=>{const d=document.documentElement,f=()=>IlmuTheme.postMessage(d.dataset.theme||"light");'
              'f();new MutationObserver(f).observe(d,{attributes:true,attributeFilter:["data-theme"]})})()');
        },
        onWebResourceError: (e) {
          if (e.isForMainFrame == true && mounted) {
            setState(() {
              failed = true;
              loading = false;
            });
          }
        },
        onNavigationRequest: (r) {
          final u = Uri.parse(r.url);
          if (!r.isMainFrame || !u.scheme.startsWith('http') || u.authority == host) return NavigationDecision.navigate;
          launchUrl(u, mode: LaunchMode.externalApplication);
          return NavigationDecision.prevent;
        },
      ));
    if (web.platform case final AndroidWebViewController a) {
      a.setMediaPlaybackRequiresUserGesture(false); // овози муаллими AI
      // Экрани пурра: лаборатория ва олимпиадаи назоратшаванда
      a.setCustomWidgetCallbacks(
        onShowCustomWidget: (w, _) {
          full = OverlayEntry(builder: (_) => ColoredBox(color: Colors.black, child: w));
          Overlay.of(context).insert(full!);
        },
        onHideCustomWidget: () {
          full?.remove();
          full = null;
        },
      );
    }
    _open();
  }

  /// Камера ва микрофон (олимпиада, саволи овозӣ): иҷозати Android, баъд иҷозат ба сайт.
  Future<void> _permission(WebViewPermissionRequest r) async {
    final need = [
      if (r.types.contains(WebViewPermissionResourceType.camera)) Permission.camera,
      if (r.types.contains(WebViewPermissionResourceType.microphone)) Permission.microphone,
    ];
    final got = await need.request();
    need.isNotEmpty && got.values.every((s) => s.isGranted) ? await r.grant() : await r.deny();
  }

  Future<void> _open() async {
    final ua = await web.getUserAgent() ?? '';
    // Сайт бо ин нишона бахши «скачат кардани барнома»-ро дар дохили барнома пинҳон мекунад
    if (!ua.contains('IlmuAmalApp')) await web.setUserAgent('$ua IlmuAmalApp/1.4');
    await web.loadRequest(Uri.parse('${widget.url}/'));
  }

  @override
  Widget build(BuildContext context) {
    final bg = dark ? const Color(0xFF15140F) : const Color(0xFFF3EEE3);
    if (failed) return _offline(context);
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (did, _) async {
        if (did) return;
        if (await web.canGoBack()) return web.goBack();
        await SystemNavigator.pop();
      },
      child: AnnotatedRegion<SystemUiOverlayStyle>(
        value: (dark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark)
            .copyWith(statusBarColor: Colors.transparent, systemNavigationBarColor: bg),
        child: Scaffold(
          backgroundColor: bg,
          body: SafeArea(
            child: Stack(children: [
              WebViewWidget(controller: web),
              if (loading) ColoredBox(color: bg, child: Center(child: Image.asset('assets/img/logo.png', width: 96))),
            ]),
          ),
        ),
      ),
    );
  }

  Widget _offline(BuildContext context) => Scaffold(
        body: SafeArea(
          child: Center(
            child: Padding(
              padding: const EdgeInsets.all(28),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                const Icon(Icons.cloud_off_rounded, size: 54, color: Color(0xFF6F6A5F)),
                const SizedBox(height: 14),
                Text(ru ? 'Сайт недоступен' : 'Сайт дастрас нест', style: Theme.of(context).textTheme.headlineSmall),
                const SizedBox(height: 8),
                Text(ru ? 'Проверьте интернет и нажмите «Повторить».' : 'Интернетро санҷед ва «Аз нав»-ро пахш кунед.', textAlign: TextAlign.center),
                const SizedBox(height: 22),
                FilledButton(
                  onPressed: () {
                    setState(() {
                      failed = false;
                      loading = true;
                    });
                    _open();
                  },
                  style: FilledButton.styleFrom(minimumSize: const Size(220, 52)),
                  child: Text(ru ? 'Повторить' : 'Аз нав'),
                ),
              ]),
            ),
          ),
        ),
      );
}
