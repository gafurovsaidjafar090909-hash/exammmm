import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import 'api.dart';

export 'api.dart' show ApiError, Json;

/// Як қисми курс (лексия + тест).
class Day {
  Day(this.j);
  final Json j;
  int get number => j['number'] as int;
  int get module => j['module'] as int;
  String get type => j['type'] as String;
  List<Json> get slides => (j['slides'] as List).cast<Json>();
  List<Json> get questions => (j['questions'] as List).cast<Json>();
}

class Subject {
  Subject(Json j)
      : modules = (j['modules'] as List).cast<Json>(),
        days = [for (final d in j['days'] as List) Day(d as Json)] {
    for (final d in days) {
      for (final q in d.questions) {
        q['part'] = d.number; // барои сабти ҷавоб
      }
    }
  }
  final List<Json> modules;
  final List<Day> days;

  List<Day> ofModule(int m) => days.where((d) => d.module == m).toList();

  /// «1.7» — модул ва рақами қисм дар дохили он.
  String code(Day d) => '${d.module}.${ofModule(d.module).indexOf(d) + 1}';
  int get questionCount => days.fold(0, (a, d) => a + d.questions.length);
}

class Stats {
  Stats(this.lectures, this.tests, this.right, this.avg, this.total, this.next);
  final int lectures, tests, right, total;
  final int? avg;
  final Day? next;
  int get ready => total == 0 ? 0 : (100 * (lectures + tests) / (2 * total)).round();
}

/// Ҳолати барнома. Мундариҷа дар дохили барнома аст ва бе интернет кор мекунад;
/// ҷавобҳо аввал дар телефон сабт мешаванд, баъд (агар корбар ворид шуда бошад) ба сервер мераванд.
class AppState extends ChangeNotifier {
  AppState(this._prefs, this._subjects, this.reactions, {http.Client? client}) {
    api = Api(
      kIsWeb ? Uri.base.origin : (_prefs.getString('server') ?? Api.builtIn),
      cookie: _prefs.getString('cookie'),
      client: client,
      onCookie: (c) => c == null ? _prefs.remove('cookie') : _prefs.setString('cookie', c),
    );
  }

  final SharedPreferences _prefs;
  final Map<String, Subject> _subjects;
  final List<Json> reactions;
  late final Api api;

  String subject = 'chem';
  String lang = 'tj';
  bool? dark; // null — мувофиқи телефон

  /// Корбари воридшуда: {id, name, login, role}; null — меҳмон.
  Json? user;

  /// null — ҳанӯз санҷида нашудааст.
  bool? online;

  Json _progress = _emptyProgress();
  Json _activity = {};
  List<Json> _queue = []; // ҷавобҳое, ки ҳанӯз ба сервер нарафтаанд
  Future<void>? _syncing, _again;
  Timer? _soon;

  static Json _emptyProgress() => {'chem': <String, dynamic>{}, 'phys': <String, dynamic>{}};

  /// Пешрафти ҳар корбар дар телефон алоҳида нигоҳ дошта мешавад.
  String get _slot => user == null ? '' : '_${user!['id']}';

  static Future<AppState> load({http.Client? client}) async {
    Future<dynamic> asset(String n) async => jsonDecode(await rootBundle.loadString('assets/content/$n.json'));
    final s = AppState(
      await SharedPreferences.getInstance(),
      {'chem': Subject(await asset('chem') as Json), 'phys': Subject(await asset('phys') as Json)},
      ((await asset('lab')) as List).cast<Json>(),
      client: client,
    );
    final p = s._prefs;
    s.subject = p.getString('subject') == 'phys' ? 'phys' : 'chem';
    s.lang = p.getString('lang') == 'ru' ? 'ru' : 'tj';
    s.dark = p.getBool('dark');
    s.user = s._read('user') as Json?;
    s._loadSlot();
    return s;
  }

  dynamic _read(String key) {
    try {
      return jsonDecode(_prefs.getString(key) ?? 'null');
    } catch (_) {
      return null; // маълумоти вайрон — аз сифр
    }
  }

  void _loadSlot() {
    final pr = _read('progress$_slot');
    _progress = pr is Map && pr['chem'] is Map && pr['phys'] is Map ? pr as Json : _emptyProgress();
    _activity = (_read('activity$_slot') as Json?) ?? {};
    _queue = ((_read('queue$_slot') as List?) ?? []).cast<Json>().toList();
  }

  void _saveSlot() {
    _prefs.setString('progress$_slot', jsonEncode(_progress));
    _prefs.setString('activity$_slot', jsonEncode(_activity));
    _prefs.setString('queue$_slot', jsonEncode(_queue));
  }

  // ── Корбар ва сервер ──
  bool get loggedIn => user != null;
  String get name => (user?['name'] ?? '') as String;
  bool get isStaff => user?['role'] == 'teacher' || user?['role'] == 'admin';

  Future<void> login(String login, String password) async =>
      _enter((await api.post('/api/auth/login', {'login': login, 'password': password}))['user'] as Json);

  Future<void> register(String name, String login, String password) async =>
      _enter((await api.post('/api/auth/register', {'name': name, 'login': login, 'password': password}))['user'] as Json);

  void _enter(Json u) {
    final guest = _progress, queue = _queue;
    user = u;
    online = true;
    _prefs.setString('user', jsonEncode(u));
    _loadSlot();
    // Кори меҳмон ба ҳисоби корбар мегузарад
    for (final s in const ['chem', 'phys']) {
      (guest[s] as Json).forEach((n, v) => _merge(s, int.parse(n), v as Json));
    }
    _queue.addAll(queue);
    _saveSlot();
    for (final k in const ['progress', 'activity', 'queue']) {
      _prefs.remove(k);
    }
    notifyListeners();
    unawaited(sync());
  }

  Future<void> logout() async {
    await sync(); // ҷавобҳои охирин гум нашаванд
    try {
      await api.post('/api/auth/logout');
    } on ApiError {/* офлайн: токен дар телефон ба ҳар ҳол нест мешавад */}
    _leave();
  }

  void _leave() {
    _soon?.cancel();
    api.cookie = null;
    _prefs.remove('cookie');
    _prefs.remove('user');
    user = null;
    _loadSlot();
    notifyListeners();
  }

  Future<void> setServer(String url) async {
    var u = url.trim().replaceAll(RegExp(r'/+$'), '');
    if (!u.contains('://')) u = 'http://$u';
    final probe = Api(u, client: api.client);
    final st = await probe.get('/api/stats');
    if (st is! Map) throw ApiError(502, 'stats');
    if (u != api.base) {
      // Сессияи сервери дигар ин ҷо эътибор надорад
      if (loggedIn) _leave();
      api.base = u;
      _prefs.setString('server', u);
    }
    online = true;
    notifyListeners();
  }

  /// Ҷавобҳоро мефиристад ва пешрафтро аз сервер мегирад. Хато намепартояд.
  /// Агар синхронизатсия аллакай равад, пас аз он боз якто мешавад — ҷавобҳои тоза намемонанд.
  Future<void> sync() {
    final now = _syncing;
    if (now == null) return _syncing = _sync().whenComplete(() => _syncing = null);
    return _again ??= now.then((_) {
      _again = null;
      return sync();
    });
  }

  Future<void> _sync() async {
    final u = user;
    if (u == null) return;
    try {
      do {
        final batch = _queue.take(500).toList();
        final tests = [
          for (final s in const ['chem', 'phys'])
            for (final e in (_progress[s] as Json).entries)
              if ((e.value as Json)['dirty'] == true)
                {'subject': s, 'part': int.parse(e.key), 'score': e.value['score'], 'total': e.value['total']},
        ];
        final r = await api.post('/api/me/sync', {'answers': batch, 'tests': tests}, const Duration(seconds: 30)) as Json;
        if (user?['id'] != u['id']) return; // дар ин миён корбар иваз шуд
        _queue.removeRange(0, batch.length);
        for (final t in tests) {
          final d = (_progress[t['subject']] as Json)['${t['part']}'] as Json;
          if (d['score'] == t['score']) d.remove('dirty');
        }
        for (final t in (r['tests'] as List).cast<Json>()) {
          _merge(t['subject'] as String, t['part'] as int, {'score': t['best'], 'total': t['total']});
        }
        // Сервер ҳама ҷавобҳоро медонад, ба ғайр аз онҳое, ки ҳоло дар навбатанд
        _activity = {for (final e in (r['days'] as Json).entries) e.key: List<int>.from(e.value as List)};
        for (final q in _queue) {
          _count(dayKey(DateTime.fromMillisecondsSinceEpoch(q['at'] as int)), q['ok'] == true);
        }
        user = r['user'] as Json;
        _prefs.setString('user', jsonEncode(user));
        _saveSlot();
      } while (_queue.length >= 500);
      online = true;
    } on ApiError catch (e) {
      if (e.status == 401) return _leave();
      online = !e.offline;
    }
    notifyListeners();
  }

  void _syncSoon() {
    if (!loggedIn) return;
    _soon?.cancel();
    _soon = Timer(const Duration(seconds: 3), sync);
  }

  @override
  void dispose() {
    _soon?.cancel();
    super.dispose();
  }

  Subject subj([String? s]) => _subjects[s ?? subject]!;
  bool get isPhys => subject == 'phys';

  void setSubject(String s) => _set(() => subject = s, () => _prefs.setString('subject', s));
  void setLang(String l) => _set(() => lang = l, () => _prefs.setString('lang', l));
  void setDark(bool d) => _set(() => dark = d, () => _prefs.setBool('dark', d));

  void _set(VoidCallback change, VoidCallback save) {
    change();
    save();
    notifyListeners();
  }

  Json dayProgress(int n, [String? s]) => ((_progress[s ?? subject] as Json)['$n'] as Json?) ?? const {};
  bool lectureDone(int n, [String? s]) => dayProgress(n, s)['lec'] == true;
  bool testDone(int n, [String? s]) => dayProgress(n, s)['total'] != null;

  Json _day(String s, int n) => (_progress[s] as Json).putIfAbsent('$n', () => <String, dynamic>{}) as Json;

  /// Натиҷаи беҳтар мемонад. true — агар чизе тағйир ёфта бошад.
  bool _merge(String s, int n, Json v) {
    final d = _day(s, n);
    var changed = false;
    if (v['lec'] == true && d['lec'] != true) {
      d['lec'] = true;
      changed = true;
    }
    if (v['score'] != null && (v['score'] as int) > (d['score'] as int? ?? -1)) {
      d['score'] = v['score'];
      d['total'] = v['total'];
      v['dirty'] == true ? d['dirty'] = true : d.remove('dirty');
      changed = true;
    }
    return changed;
  }

  void markLecture(String s, int n) {
    if (_merge(s, n, {'lec': true})) _changed();
  }

  void saveTest(String s, int n, int score, int total) {
    if (_merge(s, n, {'score': score, 'total': total, 'dirty': true})) _changed();
    _syncSoon();
  }

  void _changed() {
    _saveSlot();
    notifyListeners();
  }

  static String dayKey(DateTime d) =>
      '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  /// [ҷавобҳо, дуруст] дар як рӯз.
  (int, int) activity(DateTime d) {
    final a = _activity[dayKey(d)] as List?;
    return a == null ? (0, 0) : (a[0] as int, a[1] as int);
  }

  void _count(String day, bool ok) {
    final a = _activity[day] as List?;
    _activity[day] = [(a?[0] as int? ?? 0) + 1, (a?[1] as int? ?? 0) + (ok ? 1 : 0)];
  }

  void logAnswer(String s, int part, bool ok) {
    final now = DateTime.now();
    _count(dayKey(now), ok);
    _queue.add({'subject': s, 'part': part, 'ok': ok, 'at': now.millisecondsSinceEpoch});
    if (_queue.length > 5000) _queue.removeAt(0); // меҳмоне, ки ҳеҷ гоҳ ворид намешавад
    _changed();
    _syncSoon();
  }

  (int, int) get totals => _activity.values.fold(
      (0, 0), (a, v) => (a.$1 + ((v as List)[0] as int), a.$2 + (v[1] as int)));

  int get streak {
    final t = DateTime.now();
    // Имрӯз ҳанӯз ҳал накарда бошад ҳам, силсилаи дирӯза гум намешавад.
    var i = activity(t).$1 > 0 ? 0 : 1, n = 0;
    while (activity(DateTime(t.year, t.month, t.day - i)).$1 > 0) {
      n++;
      i++;
    }
    return n;
  }

  Stats stats([String? s]) {
    final sub = subj(s);
    var lec = 0, tests = 0, right = 0;
    var sum = 0.0;
    Day? next;
    for (final d in sub.days) {
      final p = dayProgress(d.number, s);
      if (p['lec'] == true) lec++;
      if (p['total'] != null) {
        tests++;
        right += p['score'] as int;
        sum += (p['score'] as int) / (p['total'] as int);
      } else {
        next ??= d;
      }
    }
    return Stats(lec, tests, right, tests == 0 ? null : (100 * sum / tests).round(), sub.days.length, next);
  }
}

class AppScope extends InheritedNotifier<AppState> {
  const AppScope({super.key, required AppState state, required super.child}) : super(notifier: state);
}

extension AppContext on BuildContext {
  AppState get app => dependOnInheritedWidgetOfExactType<AppScope>()!.notifier!;

  /// Барои onTap ва initState — бе обуна.
  AppState get appRead => getInheritedWidgetOfExactType<AppScope>()!.notifier!;
  String tr(String tj, String ru) => app.lang == 'ru' ? ru : tj;

  /// Майдони дузабона: title_tj / title_ru.
  String pick(Json j, String key) => (j['${key}_${app.lang}'] ?? j['${key}_tj'] ?? '') as String;
  bool get isDark => app.dark ?? (MediaQuery.platformBrightnessOf(this) == Brightness.dark);
}
