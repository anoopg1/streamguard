class StreamSession {
  final String id;
  final String streamTitle;
  final DateTime startedAt;
  final DateTime? endedAt;
  final int peakViewers;
  final double? durationSeconds;
  final int? avgViewers;

  const StreamSession({
    required this.id,
    required this.streamTitle,
    required this.startedAt,
    this.endedAt,
    required this.peakViewers,
    this.durationSeconds,
    this.avgViewers,
  });

  factory StreamSession.fromJson(Map<String, dynamic> json) => StreamSession(
        id: json['id'] as String,
        streamTitle: json['stream_title'] as String,
        startedAt: DateTime.parse(json['started_at'] as String),
        endedAt: json['ended_at'] != null ? DateTime.parse(json['ended_at'] as String) : null,
        peakViewers: json['peak_viewers'] as int? ?? 0,
        durationSeconds: double.tryParse(json['duration_seconds']?.toString() ?? '0'),
        avgViewers: json['avg_viewers'] as int?,
      );

  Duration get duration => Duration(seconds: durationSeconds?.toInt() ?? 0);
}
