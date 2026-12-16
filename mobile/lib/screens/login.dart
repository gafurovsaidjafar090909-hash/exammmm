import 'package:flutter/material.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';

/// Матни хато барои корбар: офлайн ё ҷавоби худи сервер.
String errText(BuildContext context, Object e) => e is ApiError && !e.offline
    ? e.detail
    : context.tr('Сервер дастрас нест. Интернетро санҷед.', 'Сервер недоступен. Проверьте интернет.');

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final name = TextEditingController(), login = TextEditingController(), pw = TextEditingController();
  bool reg = false, busy = false, show = false;
  String? error;

  @override
  void dispose() {
    name.dispose();
    login.dispose();
    pw.dispose();
    super.dispose();
  }

  Future<void> _go() async {
    if (busy) return;
    final app = context.appRead;
    FocusScope.of(context).unfocus();
    setState(() {
      busy = true;
      error = null;
    });
    try {
      reg ? await app.register(name.text.trim(), login.text.trim(), pw.text) : await app.login(login.text.trim(), pw.text);
      if (mounted) Navigator.pop(context);
    } catch (e) {
      if (mounted) {
        setState(() {
          busy = false;
          error = errText(context, e);
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p;
    Widget field(String label, TextEditingController c, {bool secret = false, String? hint, Iterable<String>? fill, bool last = false}) => Padding(
          padding: const EdgeInsets.only(top: 16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(label, style: sans(15.5, p.ink, w: 600)),
            const SizedBox(height: 6),
            TextField(
              controller: c,
              obscureText: secret && !show,
              autocorrect: false,
              enableSuggestions: !secret,
              autofillHints: fill,
              textInputAction: last ? TextInputAction.done : TextInputAction.next,
              onSubmitted: last ? (_) => _go() : null,
              style: sans(17, p.ink),
              decoration: InputDecoration(
                helperText: hint, helperMaxLines: 2, filled: true, fillColor: p.soft,
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: p.line)),
                focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: p.acc, width: 2)),
                suffixIcon: secret
                    ? IconButton(
                        tooltip: context.tr('Нишон додани парол', 'Показать пароль'),
                        onPressed: () => setState(() => show = !show), icon: Icon(show ? Icons.visibility_off_outlined : Icons.visibility_outlined))
                    : null,
              ),
            ),
          ]),
        );
    return SubPage(
      title: 'IlmuAmal.tj',
      child: AutofillGroup(
        child: PageList(shell: false, children: [
          PaperCard(
            pad: 22,
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Head(context.tr('Хуш омадед', 'Добро пожаловать'), reg ? context.tr('Бақайдгирӣ', 'Регистрация') : context.tr('Ворид шудан', 'Вход'),
                  lead: context.tr('Ҳисоби шумо дар сайт ва дар барнома якест. Пешрафт дар ҳарду нигоҳ дошта мешавад.', 'Аккаунт на сайте и в приложении один. Прогресс сохраняется в обоих.')),
              const SizedBox(height: 18),
              Seg(value: reg, onChanged: (v) => setState(() {
                    reg = v;
                    error = null;
                  }), items: {false: context.tr('Ворид шудан', 'Вход'), true: context.tr('Бақайдгирӣ', 'Регистрация')}),
              if (reg) field(context.tr('Ном', 'Имя'), name, fill: const [AutofillHints.name]),
              field(context.tr('Логин', 'Логин'), login, fill: const [AutofillHints.username],
                  hint: reg ? context.tr('3–32 ҳарфи лотинӣ ё рақам', '3–32 латинские буквы или цифры') : null),
              field(context.tr('Парол', 'Пароль'), pw, secret: true, last: true, fill: [reg ? AutofillHints.newPassword : AutofillHints.password],
                  hint: reg ? context.tr('Ақаллан 6 аломат', 'Минимум 6 символов') : null),
              if (error != null)
                Padding(
                  padding: const EdgeInsets.only(top: 14),
                  child: Semantics(
                    liveRegion: true,
                    child: Container(
                        padding: const EdgeInsets.all(13),
                        decoration: BoxDecoration(color: p.badBg, borderRadius: BorderRadius.circular(12)),
                        child: Text(error!, style: sans(15, p.bad, w: 600))),
                  ),
                ),
              const SizedBox(height: 20),
              Btn(busy ? context.tr('Лаҳзае…', 'Минутку…') : (reg ? context.tr('Бақайдгирӣ', 'Зарегистрироваться') : context.tr('Ворид шудан', 'Войти')),
                  onTap: busy ? null : _go),
            ]),
          ),
          const SizedBox(height: 14),
          Text(context.tr('Курс, тестҳо ва лаборатория бе воридшавӣ ҳам кор мекунанд.', 'Курс, тесты и лаборатория работают и без входа.'),
              textAlign: TextAlign.center, style: sans(14.5, p.mut)),
          const ServerTile(),
        ]),
      ),
    );
  }
}

/// Ҳолати сервер; пахш — иваз кардани суроға (дар версияи веб суроға ҳамеша худи сайт аст).
class ServerTile extends StatelessWidget {
  const ServerTile({super.key});

  Future<void> _edit(BuildContext context) async {
    final app = context.appRead, p = context.p, c = TextEditingController(text: app.api.base);
    String? err;
    var busy = false;
    await showDialog<void>(
      context: context,
      builder: (d) => StatefulBuilder(
        builder: (d, set) => AlertDialog(
          backgroundColor: p.card,
          title: Text(context.tr('Суроғаи сервер', 'Адрес сервера'), style: serif(22, p.ink)),
          content: TextField(
              controller: c, autocorrect: false, keyboardType: TextInputType.url, style: sans(16, p.ink),
              decoration: InputDecoration(errorText: err, errorMaxLines: 3, hintText: 'https://…')),
          actions: [
            TextButton(onPressed: () => Navigator.pop(d), child: Text(context.tr('Бекор', 'Отмена'))),
            TextButton(
                onPressed: busy
                    ? null
                    : () async {
                        set(() => busy = true);
                        try {
                          await app.setServer(c.text);
                          if (d.mounted) Navigator.pop(d);
                        } catch (_) {
                          if (d.mounted) {
                            set(() {
                              busy = false;
                              err = context.tr('Ин суроға ҷавоб надод.', 'Этот адрес не отвечает.');
                            });
                          }
                        }
                      },
                child: Text(context.tr('Пайваст шудан', 'Подключить'))),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (kIsWebApp) return const SizedBox.shrink();
    final app = context.app, p = context.p;
    return TextButton.icon(
      onPressed: () => _edit(context),
      icon: Icon(app.online == false ? Icons.cloud_off_rounded : Icons.cloud_outlined, size: 18, color: p.mut),
      label: Text('${context.tr('Сервер', 'Сервер')}: ${Uri.tryParse(app.api.base)?.authority ?? app.api.base}', style: sans(13.5, p.mut, w: 600)),
    );
  }
}

/// Корт барои меҳмон: «ворид шавед».
class LoginCard extends StatelessWidget {
  const LoginCard(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(text, textAlign: TextAlign.center, style: sans(16, context.p.mut)),
          const SizedBox(height: 16),
          Btn(context.tr('Ворид шудан', 'Войти'), icon: Icons.login_rounded, onTap: () => open(context, const LoginScreen())),
        ]),
      );
}

/// Маълумот аз сервер: боркунӣ, хато бо «Аз нав», тоза кардан бо [reload].
class Remote<T> extends StatefulWidget {
  const Remote({super.key, required this.load, required this.builder});
  final Future<T> Function() load;
  final Widget Function(BuildContext, T, Future<void> Function() reload) builder;
  @override
  State<Remote<T>> createState() => _RemoteState<T>();
}

class _RemoteState<T> extends State<Remote<T>> {
  T? data;
  Object? error;
  int _n = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final n = ++_n;
    if (error != null) setState(() => error = null);
    try {
      final d = await widget.load();
      if (mounted && n == _n) setState(() => data = d);
    } catch (e) {
      if (!mounted || n != _n) return;
      if (e is ApiError && e.status == 401) context.appRead.sync(); // сессия гузашт
      setState(() => error = e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p;
    if (error != null && data == null) {
      return PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Icon(Icons.cloud_off_rounded, size: 38, color: p.mut),
          const SizedBox(height: 8),
          Text(errText(context, error!), textAlign: TextAlign.center, style: sans(16, p.mut)),
          const SizedBox(height: 14),
          Btn(context.tr('Аз нав', 'Повторить'), outline: true, small: true, onTap: _load),
        ]),
      );
    }
    if (data == null) return Padding(padding: const EdgeInsets.all(40), child: Center(child: CircularProgressIndicator(color: p.acc)));
    return widget.builder(context, data as T, _load);
  }
}
