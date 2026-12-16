import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';
import 'package:record/record.dart';

import 'recorder_io.dart' if (dart.library.js_interop) 'recorder_web.dart';

/// Микрофон → (байтҳо, навъ) барои /api/ai/voice.
class VoiceRecorder {
  final _r = AudioRecorder();

  Future<bool> start() async {
    if (!await _r.hasPermission()) return false;
    final path = kIsWeb ? '' : '${(await getTemporaryDirectory()).path}/question.m4a';
    await _r.start(RecordConfig(encoder: kIsWeb ? AudioEncoder.opus : AudioEncoder.aacLc, numChannels: 1, bitRate: 64000), path: path);
    return true;
  }

  Future<(Uint8List, String)?> stop() async {
    final path = await _r.stop();
    if (path == null) return null;
    if (kIsWeb) {
      final r = await http.get(Uri.parse(path)); // blob:
      return (r.bodyBytes, (r.headers['content-type'] ?? 'audio/webm').split(';').first);
    }
    return (await readAndDelete(path), 'audio/mp4');
  }

  Future<void> dispose() => _r.dispose();
}
