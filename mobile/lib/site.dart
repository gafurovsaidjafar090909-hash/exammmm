import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

import 'screens/login.dart' show ServerTile;
import 'shell.dart';
import 'state.dart';
import 'theme.dart';
import 'widgets.dart';

/// Худи сайт дар дохили барнома. Агар сервер дастрас набошад — курс бе интернет (Shell).
class SiteScreen extends StatefulWidget {
  const SiteScreen({super.key});
  @override
  State<SiteScreen> createState() => _SiteScreenState();
}

class _SiteScreenState extends State<SiteScreen> {
  late final WebViewController web;
  String? base;
  bool failed = false, loading = true, dark = false;
  OverlayEntry? full;

  @override
  void initState() {
    super.initState();
    web = WebViewController(onPermissionRequest: _permission)
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..addJavaScriptChannel('IlmuTheme', onMessageReceived: (m) {
        if (mounted) setState(() => dark = m.message == 'dark');
      })
      ..setNavigationDelegate(NavigationDelegate(
        onPageStarted: (_) => failed = false,
        onPageFinished: (_) {
          if (!mounted) return;
          setState(() => loading = false);
          // Ранги навори боло мувофиқи мавзӯи сайт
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
          if (!r.isMainFrame || !u.scheme.startsWith('http') || u.authority == Uri.parse(base!).authority) return NavigationDecision.navigate;
          launchUrl(u, mode: LaunchMode.externalApplication);
          return NavigationDecision.prevent;
        },
      ));
    if (web.platform case final AndroidWebViewController a) {
      a.setMediaPlaybackRequiresUserGesture(false); // овози муаллим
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
  }

  Future<void> _permission(WebViewPermissionRequest r) async {
    final need = [
      if (r.types.contains(WebViewPermissionResourceType.camera)) Permission.camera,
      if (r.types.contains(WebViewPermissionResourceType.microphone)) Permission.microphone,
    ];
    final got = await need.request();
    need.isNotEmpty && got.values.every((s) => s.isGranted) ? await r.grant() : await r.deny();
  }

  Future<void> _open(String b) async {
    base = b;
    final ua = await web.getUserAgent() ?? '';
    if (!ua.contains('IlmuAmalApp')) await web.setUserAgent('$ua IlmuAmalApp/1.2');
    await web.loadRequest(Uri.parse('$b/'));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final b = context.app.api.base; // бори аввал ё суроғаи нав
    if (b != base) _open(b);
  }

  @override
  Widget build(BuildContext context) {
    if (failed) return _offline(context);
    final p = dark ? Pal.darkPal : Pal.light;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (did, _) async {
        if (did) return;
        if (await web.canGoBack()) return web.goBack();
        await SystemNavigator.pop();
      },
      child: Scaffold(
        backgroundColor: p.bg,
        body: SafeArea(
          child: Stack(children: [
            WebViewWidget(controller: web),
            if (loading) ColoredBox(color: p.bg, child: Center(child: Image.asset('assets/img/logo.png', width: 96))),
          ]),
        ),
      ),
    );
  }

  Widget _offline(BuildContext context) {
    final p = context.p;
    return Scaffold(
      body: Paper(
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(26),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  Icon(Icons.cloud_off_rounded, size: 54, color: p.mut),
                  const SizedBox(height: 14),
                  Text(context.tr('Сайт дастрас нест', 'Сайт недоступен'), textAlign: TextAlign.center, style: serif(29, p.ink)),
                  const SizedBox(height: 8),
                  Text(context.tr('Интернетро санҷед. Курс ва тестҳоро бе интернет ҳам хондан мумкин аст.', 'Проверьте интернет. Курс и тесты можно открыть и без него.'),
                      textAlign: TextAlign.center, style: sans(16.5, p.mut)),
                  const SizedBox(height: 22),
                  Btn(context.tr('Аз нав', 'Повторить'), onTap: () {
                    setState(() {
                      failed = false;
                      loading = true;
                    });
                    _open(base!);
                  }),
                  const SizedBox(height: 10),
                  Btn(context.tr('Бе интернет хондан', 'Открыть без интернета'), outline: true, onTap: () => open(context, const Shell())),
                  const ServerTile(),
                ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
