// Санҷиш бо сервери воқеӣ. Сервер бо базаи муваққатӣ:
//   OMUZ_DB=/tmp/t.db PORT=8055 .venv/bin/python -m app
//   flutter test test/server_test.dart --dart-define=TEST_SERVER=http://127.0.0.1:8055 --dart-define=TEST_TEACHER=логин:парол
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:ilmuamal/state.dart';
import 'package:ilmuamal/voice.dart';
import 'package:shared_preferences/shared_preferences.dart';

const server = String.fromEnvironment('TEST_SERVER');
const teacher = String.fromEnvironment('TEST_TEACHER');

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  HttpOverrides.global = null; // шабакаи воқеӣ
  final skip = server.isEmpty ? 'TEST_SERVER нест' : null;
  final login = 'u${DateTime.now().millisecondsSinceEpoch % 100000000}';

  Future<AppState> boot() async {
    SharedPreferences.setMockInitialValues({'server': server});
    return AppState.load();
  }

  test('меҳмон → бақайдгирӣ → пешрафт ба сервер → дастгоҳи нав', () async {
    final s = await boot();
    for (var i = 0; i < 3; i++) {
      s.logAnswer('chem', 1, i != 1);
      await Future<void>.delayed(const Duration(milliseconds: 2));
    }
    s.saveTest('chem', 1, 15, 20);
    await s.register('Санҷиш', login, 'parol123');
    await s.sync();
    expect(s.online, isTrue);
    expect(s.user!['login'], login);

    final prof = await s.api.get('/api/me/profile') as Json;
    expect((prof['total'], prof['correct'], prof['streak']), (3, 2, 1));
    expect((prof['subjects'] as Json)['chem']['parts'], 1);

    // Такрори синхронизатсия чизеро дучанд намекунад
    await s.sync();
    expect((await s.api.get('/api/me/profile') as Json)['total'], 3);

    await s.logout();
    expect(s.loggedIn, isFalse);
    expect(s.testDone(1, 'chem'), isFalse); // меҳмон пешрафти корбарро намебинад

    final b = await boot(); // телефони дигар
    await b.login(login, 'parol123');
    await b.sync();
    expect(b.dayProgress(1, 'chem')['score'], 15);
    expect(b.totals, (3, 2));
    expect(b.streak, 1);

    final r = await b.api.get('/api/rating?period=all&subject=all') as Json;
    expect((r['me'] as Json)['points'], 15);

    b.saveTest('chem', 1, 18, 20);
    b.saveTest('chem', 1, 4, 20); // натиҷаи бад беҳтаринро вайрон намекунад
    await b.sync();
    expect(((await b.api.get('/api/rating') as Json)['me'] as Json)['points'], 18);
  }, skip: skip);

  test('хатоҳо: пароли нодуруст, логини банд, сервери нест', () async {
    final s = await boot();
    await expectLater(s.login(login, 'xato-parol'), throwsA(isA<ApiError>().having((e) => e.status, 'status', 401)));
    await expectLater(s.register('Дигар', login, 'parol123'), throwsA(isA<ApiError>().having((e) => e.status, 'status', 409)));
    await expectLater(s.setServer('http://127.0.0.1:9'), throwsA(isA<ApiError>()));
    expect(s.api.base, server);
    await s.login(login, 'parol123');
    s.api.base = 'http://127.0.0.1:9'; // интернет канда шуд
    s.logAnswer('phys', 2, true);
    await s.sync();
    expect(s.online, isFalse);
    expect(s.loggedIn, isTrue);
    s.api.base = server;
    await s.sync();
    expect((await s.api.get('/api/me/profile') as Json)['subjects']['phys']['answers'], 1);
  }, skip: skip);

  test('олимпиада: муаллим эълон мекунад, хонанда месупорад, AI месанҷад', () async {
    final t = await boot();
    final (l, p) = (teacher.split(':')[0], teacher.split(':')[1]);
    await t.login(l, p);
    final o = await t.api.post('/api/olympiads', {
      'title': 'Санҷиши барнома', 'subject': 'phys', 'minutes': 5, 'proctor': false,
      'custom': [
        {'kind': 'single', 'text': 'Воҳиди қувва кадом аст?', 'options': ['Ҷоул', 'Нютон', 'Ватт', 'Паскал'], 'correct': 1},
        {'kind': 'open', 'text': 'Қонуни Омро нависед', 'reference': 'I = U/R', 'points': 2},
      ],
    }) as Json;
    final url = '/api/olympiads/${o['id']}';

    final s = await boot();
    await s.login(login, 'parol123');
    expect(((await s.api.get('/api/olympiads')) as List).any((x) => x['id'] == o['id'] && x['status'] == 'live'), isTrue);
    final st = await s.api.post('$url/start') as Json;
    expect(st['questions'].toString().contains('reference'), isFalse); // ҷавоби намунавӣ пинҳон
    await s.api.post('$url/save', {'answers': [1, null]});
    expect((await s.api.post('$url/start') as Json)['saved'], [1, null]); // идома
    final sub = await s.api.post('$url/submit', {'answers': [1, 'I = U/R']}) as Json;
    expect((sub['score'], sub['pending'], sub['total']), (1, 1, 3));
    final g = await s.api.post('$url/grade-next', null, const Duration(seconds: 60)) as Json;
    expect((g['done'], g['total_score']), (true, 3));
    final res = await s.api.get('$url/results') as Json;
    expect(res['board'], isNull); // то анҷом ҷадвал нест
    expect((res['my'] as Json)['score'], 3);
  }, skip: skip ?? (teacher.isEmpty ? 'TEST_TEACHER нест' : null), timeout: const Timeout(Duration(minutes: 2)));

  test('AI: ҷавоби тоҷикӣ ва овози мардона', () async {
    final s = await boot();
    final st = await s.api.get('/api/ai/status') as Json;
    expect((st['enabled'], st['tts']), (true, true));
    final parts = await s.api.chat({
      'messages': [{'role': 'user', 'content': 'Мол чист? Бо як ҷумла.'}], 'subject': 'chem', 'lang': 'tj',
    }).toList();
    final text = parts.join();
    // ignore: avoid_print
    print('AI (${parts.length} қисм): $text');
    expect(text.toLowerCase(), contains('мол'));
    final wav = await s.api.tts(TeacherVoice.sentences(text).first);
    expect(String.fromCharCodes(wav.take(4)), 'RIFF');
    expect(wav.length, greaterThan(16000));
  }, skip: skip, timeout: const Timeout(Duration(minutes: 2)));

  test('ҷумлаҳо барои овоз', () {
    expect(TeacherVoice.sentences('**Мол** — миқдор. F = 3.5 Н аст!\n### Ҳал\n• `n = m/M`'), ['Мол — миқдор.', 'F = 3.5 Н аст!', 'Ҳал', 'n = m/M']);
  });
}
