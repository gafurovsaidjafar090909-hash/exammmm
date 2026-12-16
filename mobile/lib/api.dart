import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

typedef Json = Map<String, dynamic>;

/// Хатои сервер. status 0 — сервер дастрас нест (интернет ё суроға).
class ApiError implements Exception {
  ApiError(this.status, this.detail);
  final int status;
  final String detail;
  bool get offline => status == 0;
  @override
  String toString() => detail;
}

/// Мизоҷи API-и сайт. Сессия — ҳамон cookie (omuz_sid), ки сайт истифода мебарад:
/// дар браузер худи браузер онро мефиристад, дар телефон мо нигоҳ медорем.
class Api {
  Api(this.base, {this.cookie, http.Client? client, this.onCookie}) : client = client ?? http.Client();

  /// Суроғаи сервер ҳангоми сохтан: --dart-define=API_URL=https://…
  static const builtIn = String.fromEnvironment('API_URL', defaultValue: 'https://ilmuamal.unity.tj');

  String base;
  String? cookie;
  final http.Client client;
  final void Function(String?)? onCookie;

  static const _timeout = Duration(seconds: 15);

  Uri uri(String path) => Uri.parse('$base$path');

  Map<String, String> _headers([String? type]) => {
        'Content-Type': ?type,
        if (!kIsWeb && cookie != null) 'Cookie': 'omuz_sid=$cookie',
      };

  void _readCookie(Map<String, String> h) {
    if (kIsWeb) return;
    final m = RegExp(r'omuz_sid=([^;,\s]*)').firstMatch(h['set-cookie'] ?? '');
    if (m == null) return;
    cookie = m[1]!.isEmpty ? null : m[1];
    onCookie?.call(cookie);
  }

  Future<T> _net<T>(Future<T> Function() f, [Duration t = _timeout]) async {
    try {
      return await f().timeout(t);
    } on ApiError {
      rethrow;
    } catch (e) {
      // SocketException, ClientException, TimeoutException — ҳама «сервер дастрас нест»
      throw ApiError(0, '$e');
    }
  }

  dynamic _decode(int status, String body) {
    dynamic j;
    try {
      j = body.isEmpty ? null : jsonDecode(body);
    } catch (_) {
      throw ApiError(status >= 400 ? status : 502, 'HTTP $status');
    }
    if (status >= 400) throw ApiError(status, j is Map ? '${j['detail'] ?? 'HTTP $status'}' : 'HTTP $status');
    return j;
  }

  Future<dynamic> get(String path) => _net(() async {
        final r = await client.get(uri(path), headers: _headers());
        _readCookie(r.headers);
        return _decode(r.statusCode, utf8.decode(r.bodyBytes));
      });

  Future<dynamic> post(String path, [Object? body, Duration timeout = _timeout]) => _net(() async {
        final r = await client.post(uri(path), headers: _headers('application/json'), body: jsonEncode(body ?? {}));
        _readCookie(r.headers);
        return _decode(r.statusCode, utf8.decode(r.bodyBytes));
      }, timeout);

  /// Ҷавоби AI қисм ба қисм.
  Stream<String> chat(Json body) async* {
    final q = http.Request('POST', uri('/api/ai/chat'))
      ..headers.addAll(_headers('application/json'))
      ..body = jsonEncode(body);
    final r = await _net(() => client.send(q), const Duration(seconds: 40));
    if (r.statusCode >= 400) _decode(r.statusCode, await r.stream.bytesToString());
    try {
      yield* r.stream.timeout(const Duration(seconds: 60)).transform(utf8.decoder);
    } catch (e) {
      throw ApiError(0, '$e');
    }
  }

  /// Матн → WAV.
  Future<Uint8List> tts(String text) => _net(() async {
        final r = await client.post(uri('/api/ai/tts'), headers: _headers('application/json'), body: jsonEncode({'text': text}));
        if (r.statusCode != 200) throw ApiError(r.statusCode, 'TTS ${r.statusCode}');
        return r.bodyBytes;
      }, const Duration(seconds: 60));

  /// Овоз → матн.
  Future<String> voice(Uint8List audio, String mime, String lang) => _net(() async {
        final r = await client.post(uri('/api/ai/voice?lang=$lang'), headers: _headers(mime), body: audio);
        return (_decode(r.statusCode, utf8.decode(r.bodyBytes))['text'] ?? '') as String;
      }, const Duration(seconds: 60));
}
