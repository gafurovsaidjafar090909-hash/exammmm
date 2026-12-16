import 'dart:async';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';

import 'api.dart';

/// Овози муаллим: матнро ҷумла ба ҷумла аз сервер (/api/ai/tts) мегирад ва пай дар пай мехонад.
class TeacherVoice extends ChangeNotifier {
  TeacherVoice(this.api);
  final Api api;
  AudioPlayer? _player;
  int _gen = 0;
  var _stopped = Completer<void>();

  void _halt() {
    if (!_stopped.isCompleted) _stopped.complete();
  }

  /// Паёме, ки ҳоло хонда мешавад.
  Object? speaking;

  static List<String> sentences(String s) {
    final clean = s.replaceAll(RegExp(r'\*\*|__|`|^#{1,6}\s*', multiLine: true), '').replaceAll(RegExp(r'^\s*[•\-]\s+', multiLine: true), '');
    final out = <String>[];
    // Нуқтаи дохили адад («3.5») ҷумларо намебурад
    for (final m in clean.split(RegExp(r'(?<=[.!?…])\s+|\n+'))) {
      if (RegExp(r'[\p{L}\d]', unicode: true).hasMatch(m)) out.add(m.trim());
    }
    return out;
  }

  Future<void> speak(Object id, String text) async {
    await stop();
    final gen = _gen;
    _stopped = Completer<void>();
    speaking = id;
    notifyListeners();
    final parts = sentences(text);
    Future<Uint8List?> fetch(String s) async {
      try {
        return await api.tts(s);
      } on ApiError {
        return null;
      }
    }

    try {
      final player = _player ??= AudioPlayer();
      Future<Uint8List?>? next = parts.isEmpty ? null : fetch(parts.first);
      for (var i = 0; i < parts.length && gen == _gen; i++) {
        final wav = await next!;
        next = i + 1 < parts.length ? fetch(parts[i + 1]) : null; // ҷумлаи оянда пешакӣ
        if (wav == null || wav.isEmpty || gen != _gen) continue;
        final done = player.onPlayerComplete.first;
        await player.play(BytesSource(wav, mimeType: 'audio/wav'));
        // Дарозии WAV (16 кГс, 16 бит) маълум аст: агар «complete» наояд, намемонем
        final limit = Duration(milliseconds: wav.length ~/ 32 + 2500);
        await Future.any([done, _stopped.future, Future<void>.delayed(limit)]);
      }
    } catch (e) {
      debugPrint('voice: $e');
    }
    if (gen == _gen) {
      speaking = null;
      notifyListeners();
    }
  }

  Future<void> stop() async {
    _gen++;
    _halt();
    if (speaking != null) {
      speaking = null;
      notifyListeners();
    }
    await _player?.stop();
  }

  @override
  void dispose() {
    _gen++;
    _halt();
    _player?.dispose();
    super.dispose();
  }
}
